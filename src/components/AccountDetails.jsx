import { useState, useEffect } from 'react';
import { useMsal } from "@azure/msal-react";

export const AccountDetails = () => {
  const { accounts } = useMsal();
  const [accountData, setAccountData] = useState(null);
  const [searchResults, setSearchResults] = useState([]);

  const recursiveSearch = (obj, searchKeys, path = '') => {
    const results = [];
    
    if (obj === null || obj === undefined) {
      return results;
    }
    
    if (typeof obj === 'object') {
      for (const [key, value] of Object.entries(obj)) {
        const currentPath = path ? `${path}.${key}` : key;
        
        // Check if current key matches any search key
        if (searchKeys.some(searchKey => key.toLowerCase().includes(searchKey.toLowerCase()))) {
          results.push({
            path: currentPath,
            key: key,
            value: value
          });
          console.log(`🎯 FOUND: ${currentPath} = `, value);
        }
        
        // Recursively search nested objects and arrays
        if (typeof value === 'object' && value !== null) {
          results.push(...recursiveSearch(value, searchKeys, currentPath));
        }
      }
    }
    
    return results;
  };

  useEffect(() => {
    if (accounts && accounts.length > 0) {
      const acc = accounts;
      const account = accounts[0];
      
      console.log('═══════════════════════════════════════════════════════');
      console.log('🔍 COMPLETE ACCOUNT OBJECT:');
      console.log('═══════════════════════════════════════════════════════');
      console.log(acc);
      console.log('═══════════════════════════════════════════════════════');
      console.log('📋 ACCOUNT OBJECT AS JSON:');
      console.log('═══════════════════════════════════════════════════════');
      console.log(JSON.stringify(account, null, 2));
      console.log('═══════════════════════════════════════════════════════');
      
      // Recursive search for Attribute14_EmpId and Attribute14
      console.log('🔎 SEARCHING FOR Attribute14_EmpId / Attribute14...');
      console.log('═══════════════════════════════════════════════════════');
      const searchKeys = ['Attribute14_EmpId', 'Attribute14', 'Attribute15'];
      const results = recursiveSearch(account, searchKeys);
      
      console.log('═══════════════════════════════════════════════════════');
      console.log(`✅ SEARCH COMPLETE: Found ${results.length} matches`);
      console.log('═══════════════════════════════════════════════════════');
      
      setAccountData(account);
      setSearchResults(results);
    }
  }, [accounts]);

  const renderValue = (value, depth = 0) => {
    if (value === null) return 'null';
    if (value === undefined) return 'undefined';
    
    if (Array.isArray(value)) {
      return (
        <div style={{ marginLeft: depth > 0 ? '20px' : '0' }}>
          {value.map((item, index) => (
            <div key={index} style={{ marginBottom: '5px' }}>
              <strong>[{index}]:</strong> {renderValue(item, depth + 1)}
            </div>
          ))}
        </div>
      );
    }
    
    if (typeof value === 'object') {
      return (
        <div style={{ marginLeft: depth > 0 ? '20px' : '0' }}>
          {Object.entries(value).map(([key, val]) => (
            <div key={key} style={{ marginBottom: '5px', borderLeft: '2px solid #ddd', paddingLeft: '10px' }}>
              <strong style={{ color: '#1976d2' }}>{key}:</strong>{' '}
              {renderValue(val, depth + 1)}
            </div>
          ))}
        </div>
      );
    }
    
    return <span style={{ fontFamily: 'monospace', fontSize: '12px' }}>{String(value)}</span>;
  };

  const isImportantField = (key) => {
    const importantFields = ['homeAccountId', 'localAccountId', 'username', 'name', 'environment', 'tenantId'];
    return importantFields.includes(key);
  };

  return (
    <div style={{ 
      marginTop: '20px', 
      padding: '15px', 
      backgroundColor: '#e1f5fe', 
      borderRadius: '8px',
      border: '2px solid #0288d1'
    }}>
      <h4 style={{ marginTop: 0, color: '#01579b' }}>🔍 Complete Account Object Details</h4>
      
      {accountData ? (
        <div>
          {searchResults.length > 0 && (
            <div style={{
              backgroundColor: '#fff',
              padding: '15px',
              borderRadius: '4px',
              border: '3px solid #4caf50',
              marginBottom: '15px'
            }}>
              <h5 style={{ marginTop: 0, color: '#2e7d32' }}>
                🎯 Recursive Search Results for Attribute14_EmpId / Attribute14 / Attribute15
              </h5>
              <p style={{ fontSize: '13px', color: '#666', marginBottom: '15px' }}>
                Found {searchResults.length} match(es) in the account object:
              </p>
              
              {searchResults.map((result, index) => (
                <div key={index} style={{
                  padding: '12px',
                  backgroundColor: '#e8f5e9',
                  borderRadius: '4px',
                  border: '2px solid #4caf50',
                  marginBottom: '10px'
                }}>
                  <div style={{ marginBottom: '8px' }}>
                    <strong style={{ color: '#2e7d32', fontSize: '14px' }}>Path:</strong>
                    <p style={{ 
                      margin: '5px 0',
                      fontFamily: 'monospace',
                      fontSize: '12px',
                      color: '#1b5e20',
                      backgroundColor: '#fff',
                      padding: '8px',
                      borderRadius: '3px',
                      wordBreak: 'break-all'
                    }}>
                      {result.path}
                    </p>
                  </div>
                  <div style={{ marginBottom: '8px' }}>
                    <strong style={{ color: '#2e7d32', fontSize: '14px' }}>Key:</strong>
                    <span style={{ 
                      marginLeft: '10px',
                      fontFamily: 'monospace',
                      fontSize: '13px',
                      fontWeight: 'bold',
                      color: '#1b5e20'
                    }}>
                      {result.key}
                    </span>
                  </div>
                  <div>
                    <strong style={{ color: '#2e7d32', fontSize: '14px' }}>Value:</strong>
                    <p style={{ 
                      margin: '5px 0 0 0',
                      fontFamily: 'monospace',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      color: '#1565c0',
                      backgroundColor: '#fff',
                      padding: '8px',
                      borderRadius: '3px'
                    }}>
                      {typeof result.value === 'object' ? JSON.stringify(result.value) : String(result.value)}
                    </p>
                  </div>
                </div>
              ))}
              
              <div style={{
                marginTop: '15px',
                padding: '10px',
                backgroundColor: '#fff3e0',
                borderRadius: '4px',
                fontSize: '12px',
                color: '#e65100'
              }}>
                💡 Check browser console for detailed logs of the entire account object and search process
              </div>
            </div>
          )}

          {searchResults.length === 0 && (
            <div style={{
              backgroundColor: '#fff',
              padding: '15px',
              borderRadius: '4px',
              border: '2px solid #ff9800',
              marginBottom: '15px'
            }}>
              <h5 style={{ marginTop: 0, color: '#e65100' }}>
                ⚠️ Attribute14_EmpId / Attribute14 Not Found
              </h5>
              <p style={{ fontSize: '13px', color: '#666' }}>
                Recursive search did not find Attribute14_EmpId or Attribute14 in the account object.
                Check the browser console for the complete account object dump.
              </p>
            </div>
          )}
          
          <div style={{
            backgroundColor: '#fff',
            padding: '15px',
            borderRadius: '4px',
            border: '1px solid #ddd',
            maxHeight: '600px',
            overflow: 'auto'
          }}>
            <h5 style={{ marginTop: 0, color: '#333' }}>All Account Properties:</h5>
            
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
                    width: '25%'
                  }}>
                    Property Name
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
                {Object.entries(accountData).map(([key, value]) => (
                  <tr key={key} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ 
                      padding: '8px', 
                      fontFamily: 'monospace',
                      fontWeight: isImportantField(key) ? 'bold' : 'normal',
                      color: isImportantField(key) ? '#0288d1' : '#333',
                      backgroundColor: isImportantField(key) ? '#e1f5fe' : 'transparent',
                      verticalAlign: 'top'
                    }}>
                      {key}
                    </td>
                    <td style={{ 
                      padding: '8px',
                      wordBreak: 'break-word',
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
              ℹ️ Important fields (homeAccountId, localAccountId, username, etc.) are highlighted in blue
            </div>
          </div>

          <div style={{
            backgroundColor: '#fff',
            padding: '15px',
            borderRadius: '4px',
            border: '2px solid #9c27b0',
            marginTop: '15px'
          }}>
            <h5 style={{ marginTop: 0, color: '#7b1fa2' }}>📌 homeAccountId Breakdown:</h5>
            
            {accountData.homeAccountId && (
              <div>
                <div style={{
                  padding: '10px',
                  backgroundColor: '#f3e5f5',
                  borderRadius: '4px',
                  marginBottom: '10px'
                }}>
                  <strong style={{ color: '#7b1fa2' }}>Full homeAccountId:</strong>
                  <p style={{ 
                    margin: '5px 0 0 0',
                    fontFamily: 'monospace',
                    fontSize: '13px',
                    fontWeight: 'bold',
                    color: '#4a148c',
                    wordBreak: 'break-all'
                  }}>
                    {accountData.homeAccountId}
                  </p>
                </div>

                {accountData.homeAccountId.includes('.') && (
                  <div>
                    <div style={{
                      padding: '10px',
                      backgroundColor: '#e3f2fd',
                      borderRadius: '4px',
                      marginBottom: '10px'
                    }}>
                      <strong style={{ color: '#1976d2' }}>Object ID (First Part):</strong>
                      <p style={{ 
                        margin: '5px 0 0 0',
                        fontFamily: 'monospace',
                        fontSize: '13px',
                        color: '#0d47a1',
                        wordBreak: 'break-all'
                      }}>
                        {accountData.homeAccountId.split('.')[0]}
                      </p>
                    </div>

                    <div style={{
                      padding: '10px',
                      backgroundColor: '#e3f2fd',
                      borderRadius: '4px'
                    }}>
                      <strong style={{ color: '#1976d2' }}>Tenant ID (Second Part):</strong>
                      <p style={{ 
                        margin: '5px 0 0 0',
                        fontFamily: 'monospace',
                        fontSize: '13px',
                        color: '#0d47a1',
                        wordBreak: 'break-all'
                      }}>
                        {accountData.homeAccountId.split('.')[1]}
                      </p>
                    </div>
                  </div>
                )}

                <div style={{
                  marginTop: '10px',
                  padding: '10px',
                  backgroundColor: '#fff3e0',
                  borderRadius: '4px',
                  fontSize: '12px',
                  color: '#e65100'
                }}>
                  💡 <strong>Format:</strong> homeAccountId = objectId.tenantId
                </div>
              </div>
            )}
          </div>

          <div style={{
            backgroundColor: '#fff',
            padding: '15px',
            borderRadius: '4px',
            border: '1px solid #ddd',
            marginTop: '15px'
          }}>
            <h5 style={{ marginTop: 0, color: '#333' }}>📄 Raw JSON:</h5>
            <pre style={{
              backgroundColor: '#f5f5f5',
              padding: '15px',
              borderRadius: '4px',
              fontSize: '11px',
              overflow: 'auto',
              maxHeight: '300px',
              fontFamily: 'monospace'
            }}>
              {JSON.stringify(accountData, null, 2)}
            </pre>
          </div>
        </div>
      ) : (
        <p style={{ color: '#666', fontSize: '14px' }}>
          No account data available. Please sign in.
        </p>
      )}
    </div>
  );
};
