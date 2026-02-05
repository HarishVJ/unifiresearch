import { useState } from 'react';
import { useMsal } from "@azure/msal-react";
import { extendedProfileRequest } from "../authConfig";
import { getAllUserProperties } from "../graph";

export const GraphExtensionAttributes = () => {
  const { instance, accounts } = useMsal();
  const [graphData, setGraphData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchExtendedProfile = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const request = {
        ...extendedProfileRequest,
        account: accounts[0]
      };

      console.log('🔐 Requesting extended profile with scopes:', extendedProfileRequest.scopes);

      const response = await instance.acquireTokenSilent(request).catch(async (e) => {
        console.log('Silent token acquisition failed, trying interactive...');
        return await instance.acquireTokenPopup(request);
      });

      console.log('✅ Token acquired with scopes:', response.scopes);
      
      const userData = await getAllUserProperties(response.accessToken);
      setGraphData(userData);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching extended profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const renderExtensionAttributes = () => {
    if (!graphData?.onPremisesExtensionAttributes) {
      return null;
    }

    const attrs = graphData.onPremisesExtensionAttributes;
    const hasAttributes = Object.values(attrs).some(val => val !== null && val !== undefined);

    if (!hasAttributes) {
      return null;
    }

    return (
      <div style={{
        marginTop: '15px',
        padding: '15px',
        backgroundColor: '#e8f5e9',
        borderRadius: '4px',
        border: '2px solid #4caf50'
      }}>
        <h5 style={{ marginTop: 0, color: '#2e7d32' }}>🎯 On-Premises Extension Attributes:</h5>
        
        <div style={{ display: 'grid', gap: '10px' }}>
          {Object.entries(attrs).map(([key, value]) => {
            if (value === null || value === undefined) return null;
            
            const isAttribute14or15 = key.toLowerCase().includes('attribute14') || key.toLowerCase().includes('attribute15');
            
            return (
              <div key={key} style={{
                padding: '10px',
                backgroundColor: isAttribute14or15 ? '#fff3e0' : '#f5f5f5',
                borderRadius: '4px',
                border: `2px solid ${isAttribute14or15 ? '#ff9800' : '#ddd'}`
              }}>
                <strong style={{ 
                  fontSize: '14px',
                  color: isAttribute14or15 ? '#e65100' : '#333'
                }}>
                  {key}:
                </strong>
                <p style={{ 
                  margin: '5px 0 0 0',
                  fontFamily: 'monospace',
                  fontSize: '13px',
                  fontWeight: isAttribute14or15 ? 'bold' : 'normal',
                  color: isAttribute14or15 ? '#e65100' : '#666'
                }}>
                  {String(value)}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div style={{ 
      marginTop: '20px', 
      padding: '15px', 
      backgroundColor: '#f3e5f5', 
      borderRadius: '8px',
      border: '2px solid #9c27b0'
    }}>
      <h4 style={{ marginTop: 0, color: '#7b1fa2' }}>🔍 Graph API - Extended User Properties</h4>
      
      <p style={{ fontSize: '13px', color: '#666', marginBottom: '15px' }}>
        Fetch all user properties from Microsoft Graph API including onPremisesExtensionAttributes 
        (extensionAttribute1-15) which may contain employee ID.
      </p>

      <button 
        onClick={fetchExtendedProfile}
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
        {loading ? 'Fetching...' : 'Fetch Extended Profile from Graph API'}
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
          <p style={{ fontSize: '12px', marginTop: '5px' }}>
            This may require admin consent for Directory.Read.All permission.
          </p>
        </div>
      )}

      {graphData && (
        <div style={{ marginTop: '15px' }}>
          <div style={{
            backgroundColor: '#fff',
            padding: '15px',
            borderRadius: '4px',
            border: '1px solid #ddd'
          }}>
            <h5 style={{ marginTop: 0, color: '#333' }}>User Properties from Graph API:</h5>
            
            <div style={{ display: 'grid', gap: '10px', marginBottom: '15px' }}>
              {graphData.employeeId && (
                <div style={{
                  padding: '10px',
                  backgroundColor: '#e3f2fd',
                  borderRadius: '4px',
                  border: '2px solid #2196f3'
                }}>
                  <strong style={{ fontSize: '14px', color: '#1976d2' }}>👤 employeeId:</strong>
                  <p style={{ 
                    margin: '5px 0 0 0',
                    fontFamily: 'monospace',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    color: '#0d47a1'
                  }}>
                    {graphData.employeeId}
                  </p>
                </div>
              )}

              {graphData.jobTitle && (
                <div style={{ padding: '8px', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
                  <strong>Job Title:</strong> {graphData.jobTitle}
                </div>
              )}

              {graphData.department && (
                <div style={{ padding: '8px', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
                  <strong>Department:</strong> {graphData.department}
                </div>
              )}

              {graphData.companyName && (
                <div style={{ padding: '8px', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
                  <strong>Company:</strong> {graphData.companyName}
                </div>
              )}
            </div>

            {renderExtensionAttributes()}

            <div style={{ 
              marginTop: '15px', 
              padding: '10px', 
              backgroundColor: '#e8eaf6',
              borderRadius: '4px',
              fontSize: '12px',
              color: '#3f51b5'
            }}>
              ℹ️ Check browser console for complete Graph API response. extensionAttribute14/15 are highlighted in orange if found.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
