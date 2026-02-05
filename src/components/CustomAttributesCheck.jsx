import { useState } from 'react';
import { useMsal } from "@azure/msal-react";
import { loginRequest } from "../authConfig";

export const CustomAttributesCheck = () => {
  const { instance, accounts } = useMsal();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAllUserAttributes = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const request = {
        ...loginRequest,
        account: accounts[0]
      };

      const response = await instance.acquireTokenSilent(request);
      const accessToken = response.accessToken;

      const graphResponse = await fetch('https://graph.microsoft.com/v1.0/me', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (!graphResponse.ok) {
        throw new Error(`HTTP error! status: ${graphResponse.status}`);
      }

      const data = await graphResponse.json();
      setUserData(data);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching user attributes:', err);
    } finally {
      setLoading(false);
    }
  };

  const renderValue = (value) => {
    if (typeof value === 'object' && value !== null) {
      return JSON.stringify(value, null, 2);
    }
    return String(value);
  };

  return (
    <div style={{ 
      marginTop: '20px', 
      padding: '15px', 
      backgroundColor: '#f5f5f5', 
      borderRadius: '8px',
      border: '2px solid #9c27b0'
    }}>
      <h4 style={{ marginTop: 0, color: '#9c27b0' }}>🔍 Custom Attributes Check</h4>
      
      <button 
        onClick={fetchAllUserAttributes}
        disabled={loading}
        style={{
          padding: '10px 20px',
          backgroundColor: '#9c27b0',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: loading ? 'not-allowed' : 'pointer',
          fontSize: '14px',
          fontWeight: 'bold'
        }}
      >
        {loading ? 'Fetching...' : 'Fetch All User Attributes'}
      </button>

      {error && (
        <div style={{
          marginTop: '15px',
          padding: '10px',
          backgroundColor: '#ffebee',
          color: '#c62828',
          borderRadius: '4px',
          fontSize: '14px'
        }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {userData && (
        <div style={{ marginTop: '15px' }}>
          <div style={{
            backgroundColor: '#fff',
            padding: '15px',
            borderRadius: '4px',
            border: '1px solid #ddd',
            maxHeight: '500px',
            overflow: 'auto'
          }}>
            <h5 style={{ marginTop: 0, color: '#333' }}>All User Attributes:</h5>
            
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
                    fontWeight: 'bold'
                  }}>
                    Attribute Name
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
                {Object.entries(userData).map(([key, value]) => (
                  <tr key={key} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ 
                      padding: '8px', 
                      fontFamily: 'monospace',
                      fontWeight: key.includes('extension') || key.includes('employeeId') ? 'bold' : 'normal',
                      color: key.includes('extension') || key.includes('employeeId') ? '#9c27b0' : '#333',
                      backgroundColor: key.includes('extension') || key.includes('employeeId') ? '#f3e5f5' : 'transparent'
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
              backgroundColor: '#e8eaf6',
              borderRadius: '4px',
              fontSize: '12px',
              color: '#3f51b5'
            }}>
              ℹ️ Custom attributes and extension properties are highlighted in purple
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
