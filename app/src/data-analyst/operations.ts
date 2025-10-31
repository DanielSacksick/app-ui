import { HttpError } from "wasp/server";
import { Client } from 'pg';
import type { User, Connector } from "wasp/entities";
import type { AuthUser } from "wasp/auth";
import crypto from 'crypto';

// Types pour les connecteurs
export interface ConnectorConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  sslmode?: 'disable' | 'prefer' | 'require';
  application_name?: string;
}

interface TestConnectionRequest {
  kind: 'postgres';
  config: ConnectorConfig;
}

interface TestConnectionResponse {
  ok: boolean;
  latency_ms?: number;
  error?: string;
}

/**
 * Test a PostgreSQL connection without persisting
 */
export const testConnection = async (
  req: any,
  res: any,
  context: any
): Promise<void> => {
  const { kind, config }: TestConnectionRequest = req.body;
  if (!context.user) {
    throw new HttpError(401, 'Authentication required');
  }

  if (kind !== 'postgres') {
    throw new HttpError(400, 'Only PostgreSQL connections are supported');
  }

  // Validate config
  if (!config.host || !config.database || !config.user || typeof config.port !== 'number') {
    throw new HttpError(400, 'Invalid connection configuration');
  }

  const startTime = Date.now();
  
  try {
    // Create PostgreSQL client with read-only settings
    const client = new Client({
      host: config.host,
      port: config.port,
      database: config.database,
      user: config.user,
      password: config.password,
      ssl: config.sslmode === 'require' ? { rejectUnauthorized: false } : config.sslmode === 'prefer',
      application_name: config.application_name || 'lutece-copilot',
      connectionTimeoutMillis: 10000, // 10 seconds timeout
      statement_timeout: 30000, // 30 seconds for queries
    });

    // Connect
    await client.connect();

    try {
      // Set read-only mode and other safety settings
      await client.query('SET SESSION CHARACTERISTICS AS TRANSACTION READ ONLY');
      await client.query('SET statement_timeout = \'30s\'');
      await client.query('SET idle_in_transaction_session_timeout = \'5s\'');
      
      // Test with a simple query
      await client.query('SELECT 1 as test');
      
      const latency = Date.now() - startTime;

      return res.json({
        ok: true,
        latency_ms: latency
      });

    } finally {
      await client.end();
    }

  } catch (error) {
    let errorMessage = 'Connection failed';
    if (error instanceof Error) {
      // Sanitize error message for security
      if (error.message.includes('timeout')) {
        errorMessage = 'Connection timeout';
      } else if (error.message.includes('authentication')) {
        errorMessage = 'Authentication failed';
      } else if (error.message.includes('database') && error.message.includes('does not exist')) {
        errorMessage = 'Database does not exist';
      } else if (error.message.includes('Connection refused')) {
        errorMessage = 'Connection refused - check host and port';
      } else {
        errorMessage = 'Connection failed - please check your credentials';
      }
    }

    return res.json({
      ok: false,
      error: errorMessage
    });
  }
};

// Encryption helpers
const ENCRYPTION_KEY = process.env.CONNECTOR_ENCRYPTION_KEY || 'dev-key-32-bytes-long-please!!';
const ALGORITHM = 'aes-256-gcm';

function encryptConfig(config: ConnectorConfig): { encData: Buffer; nonce: Buffer } {
  const key = Buffer.from(ENCRYPTION_KEY.padEnd(32, '0').slice(0, 32));
  const nonce = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, key, nonce);
  
  const plaintext = JSON.stringify(config);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, 'utf8'),
    cipher.final()
  ]);
  
  const authTag = cipher.getAuthTag();
  const encData = Buffer.concat([encrypted, authTag]);
  
  return { encData, nonce };
}

function decryptConfig(encData: Buffer, nonce: Buffer): ConnectorConfig {
  const key = Buffer.from(ENCRYPTION_KEY.padEnd(32, '0').slice(0, 32));
  
  // Split encrypted data and auth tag (last 16 bytes)
  const authTag = encData.slice(-16);
  const encrypted = encData.slice(0, -16);
  
  const decipher = crypto.createDecipheriv(ALGORITHM, key, nonce);
  decipher.setAuthTag(authTag);
  
  const decrypted = Buffer.concat([
    decipher.update(encrypted),
    decipher.final()
  ]);
  
  return JSON.parse(decrypted.toString('utf8'));
}

/**
 * Create a new connector (Wasp Action)
 */
export const createConnector = async (
  args: {
    name: string;
    kind: string;
    config: ConnectorConfig;
  },
  context: { user?: AuthUser; entities: any }
) => {
  if (!context.user) {
    throw new HttpError(401, 'Authentication required');
  }

  if (args.kind !== 'postgres') {
    throw new HttpError(400, 'Only PostgreSQL connectors are supported');
  }

  // Validate config
  if (!args.name || !args.config.host || !args.config.database || !args.config.user) {
    throw new HttpError(400, 'Invalid connector configuration');
  }

  // Encrypt the config
  const { encData, nonce } = encryptConfig(args.config);

  // Create connector with encrypted secrets
  const connector = await context.entities.Connector.create({
    data: {
      userId: context.user.id,
      kind: args.kind,
      name: args.name,
      secrets: {
        create: {
          encData,
          nonce,
          keyId: 'v1'
        }
      }
    },
    include: {
      secrets: true
    }
  });

  // Create audit log
  await context.entities.ConnectorAudit.create({
    data: {
      connectorId: connector.id,
      userId: context.user.id,
      action: 'create'
    }
  });

  return {
    id: connector.id,
    name: connector.name,
    kind: connector.kind,
    createdAt: connector.createdAt
  };
};

/**
 * Get user connectors (Wasp Query)
 */
export const getUserConnectors = async (
  args: {},
  context: { user?: AuthUser; entities: any }
): Promise<any[]> => {
  if (!context.user) {
    throw new HttpError(401, 'Authentication required');
  }

  const connectors = await context.entities.Connector.findMany({
    where: {
      userId: context.user.id
    },
    include: {
      secrets: true
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  // Return connectors with decrypted config for display (without password)
  return connectors.map((conn: any) => {
    let config: any = null;
    if (conn.secrets) {
      try {
        const decrypted = decryptConfig(conn.secrets.encData, conn.secrets.nonce);
        config = {
          host: decrypted.host,
          port: decrypted.port,
          database: decrypted.database,
          user: decrypted.user,
          sslmode: decrypted.sslmode
          // Ne pas exposer le password
        };
      } catch (error) {
        console.error('Failed to decrypt connector config:', error);
      }
    }

    return {
      id: conn.id,
      name: conn.name,
      kind: conn.kind,
      config,
      createdAt: conn.createdAt,
      updatedAt: conn.updatedAt
    };
  });
};

/**
 * Delete a connector (Wasp Action)
 */
export const deleteConnector = async (
  args: { connectorId: string },
  context: { user?: AuthUser; entities: any }
) => {
  if (!context.user) {
    throw new HttpError(401, 'Authentication required');
  }

  // Verify ownership
  const connector = await context.entities.Connector.findUnique({
    where: { id: args.connectorId }
  });

  if (!connector) {
    throw new HttpError(404, 'Connector not found');
  }

  if (connector.userId !== context.user.id) {
    throw new HttpError(403, 'Not authorized to delete this connector');
  }

  // Create audit log before deletion
  await context.entities.ConnectorAudit.create({
    data: {
      connectorId: args.connectorId,
      userId: context.user.id,
      action: 'delete'
    }
  });

  // Delete connector (cascade will delete secrets and audit logs)
  await context.entities.Connector.delete({
    where: { id: args.connectorId }
  });

  return { success: true };
};

/**
 * Upload and load CSV file into PostgreSQL (Wasp Action)
 */
export const uploadAndLoadCSV = async (
  args: {
    connectorId: string;
    fileName: string;
    fileContent: string; // Base64 encoded CSV content
    tableName?: string;
  },
  context: { user?: AuthUser; entities: any }
) => {
  if (!context.user) {
    throw new HttpError(401, 'Authentication required');
  }

  // Verify connector ownership
  const connector = await context.entities.Connector.findUnique({
    where: { id: args.connectorId },
    include: { secrets: true }
  });

  if (!connector) {
    throw new HttpError(404, 'Connector not found');
  }

  if (connector.userId !== context.user.id) {
    throw new HttpError(403, 'Not authorized to use this connector');
  }

  if (connector.kind !== 'postgres') {
    throw new HttpError(400, 'Only PostgreSQL connectors are supported');
  }

  // Decrypt config
  const config = decryptConfig(connector.secrets.encData, connector.secrets.nonce);

  // Decode CSV content
  const csvContent = Buffer.from(args.fileContent, 'base64').toString('utf-8');
  
  // Parse CSV to get columns
  const lines = csvContent.trim().split('\n');
  if (lines.length < 2) {
    throw new HttpError(400, 'CSV file must have at least a header and one data row');
  }

  const header = lines[0].split(',').map(col => col.trim().replace(/"/g, ''));
  const tableName = args.tableName || args.fileName.replace('.csv', '').replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();

  // Connect to PostgreSQL
  const client = new Client({
    host: config.host,
    port: config.port,
    database: config.database,
    user: config.user,
    password: config.password,
    ssl: config.sslmode === 'require' ? { rejectUnauthorized: false } : config.sslmode === 'prefer',
    application_name: 'lutece-copilot-csv-loader',
    connectionTimeoutMillis: 10000,
  });

  try {
    await client.connect();

    // Create table with TEXT columns (safe default)
    const columnDefs = header.map(col => `"${col}" TEXT`).join(', ');
    await client.query(`DROP TABLE IF EXISTS "${tableName}"`);
    await client.query(`CREATE TABLE "${tableName}" (${columnDefs})`);

    // Insert data row by row
    let rowsInserted = 0;
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const values = line.split(',').map(val => val.trim().replace(/^"|"$/g, ''));
      const placeholders = values.map((_, idx) => `$${idx + 1}`).join(', ');
      const columnNames = header.map(col => `"${col}"`).join(', ');

      await client.query(
        `INSERT INTO "${tableName}" (${columnNames}) VALUES (${placeholders})`,
        values
      );
      rowsInserted++;
    }

    // Create audit log
    await context.entities.ConnectorAudit.create({
      data: {
        connectorId: args.connectorId,
        userId: context.user.id,
        action: 'csv_upload',
        metadata: {
          fileName: args.fileName,
          tableName,
          rowsInserted
        }
      }
    });

    return {
      success: true,
      tableName,
      rowsInserted,
      columns: header
    };

  } catch (error) {
    console.error('CSV upload error:', error);
    throw new HttpError(500, error instanceof Error ? error.message : 'Failed to load CSV');
  } finally {
    await client.end();
  }
};
