import React from 'react';

export default function Settings() {
  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Account Settings</h1>
        <p className="text-secondary">Manage your profile and preferences.</p>
      </div>

      <div className="glass-card p-6 mb-6">
        <h3 className="text-lg font-semibold mb-4 border-b pb-4" style={{ borderColor: 'var(--border-color)' }}>Profile Information</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-secondary">Full Name</label>
            <input type="text" className="input" defaultValue="John Doe" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-secondary">Account Email</label>
            <input type="email" className="input bg-opacity-30 cursor-not-allowed" defaultValue="john@example.com" disabled />
          </div>
          <button className="btn btn-primary mt-2 text-sm">Save Changes</button>
        </div>
      </div>

      <div className="glass-card p-6 border-red-500/30">
        <h3 className="text-lg font-semibold mb-4 text-red-500">Danger Zone</h3>
        <p className="text-sm text-secondary mb-4">Once you delete your account, there is no going back. Please be certain.</p>
        <button className="btn text-sm px-4 py-2 border border-red-500 text-red-500 hover:bg-red-500/10 transition-colors">
          Delete Account
        </button>
      </div>
    </div>
  );
}
