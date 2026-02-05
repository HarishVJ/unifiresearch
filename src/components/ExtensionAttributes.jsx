import { useState, useEffect } from 'react';
import { useMsal } from "@azure/msal-react";

export const ExtensionAttributes = () => {
  const { accounts } = useMsal();
  const [extensionData, setExtensionData] = useState(null);

  useEffect(() => {
    if (accounts && accounts.length > 0) {
      const account = accounts[0];
      const claims = account.idTokenClaims;
      
      const extensions = {
        extension_EmployeeId: claims.extension_EmployeeId || null,
        extension_Email: claims.extension_Email || null,
        extension_Attributes1: claims.extension_Attributes1 || null,
        Attribute14_EmpId: claims.Attribute14_EmpId || claims.Attribute14 || null,
        Attribute15: claims.Attribute15 || null,
      };
      
      const allExtensions = Object.keys(claims).filter(key => 
        key.startsWith('extension_')
      ).reduce((acc, key) => {
        acc[key] = claims[key];
        return acc;
      }, {});
      
      setExtensionData({
        targeted: extensions,
        all: allExtensions,
        homeAccountId: account.homeAccountId || null,
        localAccountId: account.localAccountId || null
      });
    }
  }, [accounts]);

  return (
    <div style={{ 
      marginTop: '20px', 
      padding: '15px', 
      backgroundColor: '#e8f5e9', 
      borderRadius: '8px',
      border: '2px solid #4caf50'
    }}>
      <h4 style={{ marginTop: 0, color: '#2e7d32' }}>📋 Extension Attributes from ID Token</h4>
      
      {extensionData ? (
        <div>
          {(extensionData.homeAccountId || extensionData.localAccountId) && (
            <div style={{
              backgroundColor: '#fff',
              padding: '15px',
              borderRadius: '4px',
              border: '2px solid #9c27b0',
              marginBottom: '15px'
            }}>
              <h5 style={{ marginTop: 0, color: '#7b1fa2' }}>Account Identifiers:</h5>
              
              <div style={{ display: 'grid', gap: '10px' }}>
                {extensionData.homeAccountId && (
                  <div style={{
                    padding: '10px',
                    backgroundColor: '#f3e5f5',
                    borderRadius: '4px',
                    border: '2px solid #9c27b0'
                  }}>
                    <strong style={{ fontSize: '14px', color: '#7b1fa2' }}>🏠 homeAccountId:</strong>
                    <p style={{ 
                      margin: '5px 0 0 0',
                      fontFamily: 'monospace',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      color: '#4a148c',
                      wordBreak: 'break-all'
                    }}>
                      {extensionData.homeAccountId}
                    </p>
                  </div>
                )}
                
                {extensionData.localAccountId && (
                  <div style={{
                    padding: '10px',
                    backgroundColor: '#f3e5f5',
                    borderRadius: '4px',
                    border: '2px solid #9c27b0'
                  }}>
                    <strong style={{ fontSize: '14px', color: '#7b1fa2' }}>🔑 localAccountId:</strong>
                    <p style={{ 
                      margin: '5px 0 0 0',
                      fontFamily: 'monospace',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      color: '#4a148c',
                      wordBreak: 'break-all'
                    }}>
                      {extensionData.localAccountId}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
          
          <div style={{
            backgroundColor: '#fff',
            padding: '15px',
            borderRadius: '4px',
            border: '1px solid #ddd',
            marginBottom: '15px'
          }}>
            <h5 style={{ marginTop: 0, color: '#333' }}>Targeted Extension Attributes:</h5>
            
            <div style={{ display: 'grid', gap: '10px' }}>
              <div style={{
                padding: '10px',
                backgroundColor: extensionData.targeted.extension_EmployeeId ? '#e3f2fd' : '#ffebee',
                borderRadius: '4px',
                border: `2px solid ${extensionData.targeted.extension_EmployeeId ? '#2196f3' : '#ef5350'}`
              }}>
                <strong style={{ fontSize: '14px' }}>👤 extension_EmployeeId:</strong>
                <p style={{ 
                  margin: '5px 0 0 0',
                  fontFamily: 'monospace',
                  fontSize: '13px',
                  color: extensionData.targeted.extension_EmployeeId ? '#1976d2' : '#c62828'
                }}>
                  {extensionData.targeted.extension_EmployeeId || '❌ Not found'}
                </p>
              </div>

              <div style={{
                padding: '10px',
                backgroundColor: extensionData.targeted.extension_Email ? '#e3f2fd' : '#ffebee',
                borderRadius: '4px',
                border: `2px solid ${extensionData.targeted.extension_Email ? '#2196f3' : '#ef5350'}`
              }}>
                <strong style={{ fontSize: '14px' }}>📧 extension_Email:</strong>
                <p style={{ 
                  margin: '5px 0 0 0',
                  fontFamily: 'monospace',
                  fontSize: '13px',
                  color: extensionData.targeted.extension_Email ? '#1976d2' : '#c62828'
                }}>
                  {extensionData.targeted.extension_Email || '❌ Not found'}
                </p>
              </div>

              <div style={{
                padding: '10px',
                backgroundColor: extensionData.targeted.extension_Attributes1 ? '#e3f2fd' : '#ffebee',
                borderRadius: '4px',
                border: `2px solid ${extensionData.targeted.extension_Attributes1 ? '#2196f3' : '#ef5350'}`
              }}>
                <strong style={{ fontSize: '14px' }}>🔖 extension_Attributes1:</strong>
                <p style={{ 
                  margin: '5px 0 0 0',
                  fontFamily: 'monospace',
                  fontSize: '13px',
                  color: extensionData.targeted.extension_Attributes1 ? '#1976d2' : '#c62828',
                  wordBreak: 'break-all'
                }}>
                  {extensionData.targeted.extension_Attributes1 || '❌ Not found'}
                </p>
              </div>

              <div style={{
                padding: '10px',
                backgroundColor: extensionData.targeted.Attribute14_EmpId ? '#e8f5e9' : '#ffebee',
                borderRadius: '4px',
                border: `2px solid ${extensionData.targeted.Attribute14_EmpId ? '#4caf50' : '#ef5350'}`
              }}>
                <strong style={{ fontSize: '14px' }}>🆔 Attribute14_EmpId:</strong>
                <p style={{ 
                  margin: '5px 0 0 0',
                  fontFamily: 'monospace',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  color: extensionData.targeted.Attribute14_EmpId ? '#2e7d32' : '#c62828'
                }}>
                  {extensionData.targeted.Attribute14_EmpId || '❌ Not found'}
                </p>
              </div>

              <div style={{
                padding: '10px',
                backgroundColor: extensionData.targeted.Attribute15 ? '#e8f5e9' : '#ffebee',
                borderRadius: '4px',
                border: `2px solid ${extensionData.targeted.Attribute15 ? '#4caf50' : '#ef5350'}`
              }}>
                <strong style={{ fontSize: '14px' }}>🔢 Attribute15:</strong>
                <p style={{ 
                  margin: '5px 0 0 0',
                  fontFamily: 'monospace',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  color: extensionData.targeted.Attribute15 ? '#2e7d32' : '#c62828'
                }}>
                  {extensionData.targeted.Attribute15 || '❌ Not found'}
                </p>
              </div>
            </div>
          </div>

          {Object.keys(extensionData.all).length > 0 && (
            <div style={{
              backgroundColor: '#fff',
              padding: '15px',
              borderRadius: '4px',
              border: '1px solid #ddd'
            }}>
              <h5 style={{ marginTop: 0, color: '#333' }}>All Extension Attributes Found:</h5>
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
                  {Object.entries(extensionData.all).map(([key, value]) => (
                    <tr key={key} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ 
                        padding: '8px', 
                        fontFamily: 'monospace',
                        fontWeight: 'bold',
                        color: '#2e7d32'
                      }}>
                        {key}
                      </td>
                      <td style={{ 
                        padding: '8px',
                        wordBreak: 'break-word',
                        fontFamily: 'monospace',
                        fontSize: '12px'
                      }}>
                        {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {Object.keys(extensionData.all).length === 0 && (
            <div style={{
              padding: '15px',
              backgroundColor: '#fff3e0',
              borderRadius: '4px',
              border: '2px solid #ff9800',
              fontSize: '14px',
              color: '#e65100'
            }}>
              ⚠️ No extension attributes found in ID token claims. These may need to be configured in Azure AD.
            </div>
          )}
        </div>
      ) : (
        <p style={{ color: '#666', fontSize: '14px' }}>
          Loading extension attributes...
        </p>
      )}
    </div>
  );
};
