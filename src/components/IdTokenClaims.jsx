import { useState, useEffect } from 'react';
import { useMsal } from "@azure/msal-react";

export const IdTokenClaims = () => {
  const { accounts } = useMsal();
  const [idTokenClaims, setIdTokenClaims] = useState(null);

  useEffect(() => {
    if (accounts && accounts.length > 0) {
      setIdTokenClaims(accounts[0].idTokenClaims);
    }
  }, [accounts]);

  const renderValue = (value) => {
    if (Array.isArray(value)) {
      return (
        <ul style={{ margin: 0, paddingLeft: '20px' }}>
          {value.map((item, index) => (
            <li key={index}>{String(item)}</li>
          ))}
        </ul>
      );
    }
    if (typeof value === 'object' && value !== null) {
      return JSON.stringify(value, null, 2);
    }
    return String(value);
  };

  const isRoleOrImportant = (key) => {
    const importantFields = ['roles', 'wids', 'groups', 'employeeid', 'employee_id', 'extension'];
    return importantFields.some(field => key.toLowerCase().includes(field));
  };

  return (
    <div style={{ 
      marginTop: '20px', 
      padding: '15px', 
      backgroundColor: '#fff8e1', 
      borderRadius: '8px',
      border: '2px solid #ffa726'
    }}>
      <h4 style={{ marginTop: 0, color: '#f57c00' }}>🎫 ID Token Claims</h4>
      
      {idTokenClaims ? (
        <div style={{
          backgroundColor: '#fff',
          padding: '15px',
          borderRadius: '4px',
          border: '1px solid #ddd',
          maxHeight: '500px',
          overflow: 'auto'
        }}>
          <h5 style={{ marginTop: 0, color: '#333' }}>All Claims from ID Token:</h5>
          
          {idTokenClaims.roles && (
            <div style={{
              marginBottom: '15px',
              padding: '12px',
              backgroundColor: '#e3f2fd',
              borderRadius: '4px',
              border: '2px solid #2196f3'
            }}>
              <strong style={{ color: '#1976d2', fontSize: '14px' }}>👥 User Roles:</strong>
              <div style={{ marginTop: '8px' }}>
                {renderValue(idTokenClaims.roles)}
              </div>
            </div>
          )}

          {idTokenClaims.wids && (
            <div style={{
              marginBottom: '15px',
              padding: '12px',
              backgroundColor: '#f3e5f5',
              borderRadius: '4px',
              border: '2px solid #9c27b0'
            }}>
              <strong style={{ color: '#7b1fa2', fontSize: '14px' }}>🔑 Directory Role IDs (wids):</strong>
              <div style={{ marginTop: '8px' }}>
                {renderValue(idTokenClaims.wids)}
              </div>
            </div>
          )}
          
          <table style={{ 
            width: '100%', 
            borderCollapse: 'collapse',
            fontSize: '13px'
          }}>
            <thead>
              <tr style={{ backgroundColor: '#f0f0f0' }}>
                <th style={{ 
                  padding: '8px', 
                  textAlign: 'left', 
                  borderBottom: '2px solid #ddd',
                  fontWeight: 'bold',
                  width: '30%'
                }}>
                  Claim Name
                </th>
                <th style={{ 
                  padding: '8px', 
                  textAlign: 'left', 
                  borderBottom: '2px solid #ddd',
                  fontWeight: 'bold'
                }}>
                  Value
                </th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(idTokenClaims).map(([key, value]) => (
                <tr key={key} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ 
                    padding: '8px', 
                    fontFamily: 'monospace',
                    fontWeight: isRoleOrImportant(key) ? 'bold' : 'normal',
                    color: isRoleOrImportant(key) ? '#f57c00' : '#333',
                    backgroundColor: isRoleOrImportant(key) ? '#fff3e0' : 'transparent',
                    verticalAlign: 'top'
                  }}>
                    {key}
                  </td>
                  <td style={{ 
                    padding: '8px',
                    wordBreak: 'break-word',
                    fontFamily: 'monospace',
                    fontSize: '12px'
                  }}>
                    {renderValue(value)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ 
            marginTop: '15px', 
            padding: '10px', 
            backgroundColor: '#e8f5e9',
            borderRadius: '4px',
            fontSize: '12px',
            color: '#2e7d32'
          }}>
            ℹ️ Roles, groups, and extension attributes are highlighted in orange
          </div>
        </div>
      ) : (
        <p style={{ color: '#666', fontSize: '14px' }}>
          No ID token claims available. Please sign in.
        </p>
      )}
    </div>
  );
};
