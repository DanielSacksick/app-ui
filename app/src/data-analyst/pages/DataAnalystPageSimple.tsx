import { type AuthUser } from "wasp/auth";
import React from 'react';

interface DataAnalystPageProps {
  user: AuthUser;
}

const DataAnalystPageSimple = ({ user }: DataAnalystPageProps) => {
  return (
    <div className="bg-background text-foreground min-h-screen w-full">
      <div className="flex h-screen overflow-hidden">
        <div className="flex-1 flex flex-col">
          <div className="p-8">
            <h1 className="text-2xl font-bold">Data Analyst Copilot</h1>
            <p>Welcome, {user.email}!</p>
            <p>This is a simplified version to test if the basic page renders.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DataAnalystPageSimple;
