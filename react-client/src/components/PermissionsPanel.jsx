import React, { useState, useEffect } from "react";
import { getAuthorizedScopes, updateAuthorizedScopes } from "../authService";

const AVAILABLE_PERMISSIONS = [
  {
    scope: "notes.read",
    label: "Read notes",
    description: "Allows Secure Notes to retrieve and display your notes.",
  },
  {
    scope: "notes.write",
    label: "Create and edit notes",
    description:
      "Allows Secure Notes to create new notes and modify existing ones.",
  },
  {
    scope: "notes.delete",
    label: "Delete notes",
    description: "Allows Secure Notes to delete your notes.",
  },
  {
    scope: "notes.key",
    label: "Access encryption key",
    description:
      "Allows Secure Notes to retrieve your encryption key and decrypt your notes.",
  },
];

export default function PermissionsPanel({ onPermissionsChanged, onError }) {
  const [scopes, setScopes] = useState([]);
  const [originalScopes, setOriginalScopes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadPermissions();
  }, []);

  const loadPermissions = async () => {
    setLoading(true);

    try {
      const data = await getAuthorizedScopes();
      const grantedScopes = data.scopes || [];

      setScopes(grantedScopes);
      setOriginalScopes(grantedScopes);
    } catch (err) {
      onError("Could not load permissions: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePermissionChange = (scope) => {
    setScopes((currentScopes) =>
      currentScopes.includes(scope)
        ? currentScopes.filter((item) => item !== scope)
        : [...currentScopes, scope],
    );
  };

  const hasChanges = () => {
    return (
      scopes.length !== originalScopes.length ||
      !scopes.every((scope) => originalScopes.includes(scope))
    );
  };

  const handleSave = async () => {
    setSaving(true);

    try {
      await updateAuthorizedScopes(scopes);
      setOriginalScopes(scopes);

      onPermissionsChanged(scopes);
    } catch (err) {
      onError("Could not update permissions: " + err.message);
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="permissions-card">
        <h2>Application Permissions</h2>
        <p>Loading permissions...</p>
      </div>
    );
  }

  return (
    <div className="permissions-card">
      <h2>Application Permissions</h2>

      <p className="permissions-description">
        Manage what Secure Notes is allowed to access. Changes will require a
        new authorization.
      </p>

      <div className="permission-list">
        {AVAILABLE_PERMISSIONS.map((permission) => (
          <div className="permission-item" key={permission.scope}>
            <input
              type="checkbox"
              id={permission.scope}
              checked={scopes.includes(permission.scope)}
              onChange={() => handlePermissionChange(permission.scope)}
              disabled={saving}
            />

            <div>
              <label htmlFor={permission.scope}>{permission.label}</label>
              <p>{permission.description}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="permissions-actions">
        <button
          className="btn btn-primary"
          onClick={handleSave}
          disabled={!hasChanges() || saving}
        >
          {saving ? "Saving..." : "Save Permissions"}
        </button>

        <button
          className="btn btn-danger-outline"
          onClick={loadPermissions}
          disabled={!hasChanges() || saving}
        >
          Discard Changes
        </button>
      </div>
    </div>
  );
}
