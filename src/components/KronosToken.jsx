import { useState } from 'react';

export const KronosToken = () => {
  const [tokenData, setTokenData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchKronosToken = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const url = "https://dgs-uat.npr.mykronos.com/oauth/token";
      
      const payload = new URLSearchParams({
        "password-realm": "9825b67f-4401-48b3-bee0-0d31b28d4f28"
      });
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'accept': 'application/json',
          'content-type': 'application/x-www-form-urlencoded'
        },
        body: payload
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setTokenData(data);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching Kronos token:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      marginTop: '20px', 
      padding: '15px', 
      backgroundColor: '#f9f9f9', 
      borderRadius: '8px',
      border: '2px solid #ff6b35'
    }}>
      <h4 style={{ marginTop: 0, color: '#ff6b35' }}>🔑 Kronos OAuth Token</h4>
      
      <button 
        onClick={fetchKronosToken}
        disabled={loading}
        style={{
          padding: '10px 20px',
          backgroundColor: '#ff6b35',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: loading ? 'not-allowed' : 'pointer',
          fontSize: '14px',
          fontWeight: 'bold'
        }}
      >
        {loading ? 'Fetching...' : 'Fetch Kronos Token'}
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

      {tokenData && (
        <div style={{ marginTop: '15px' }}>
          <div style={{
            backgroundColor: '#fff',
            padding: '15px',
            borderRadius: '4px',
            border: '1px solid #ddd'
          }}>
            <h5 style={{ marginTop: 0, color: '#333' }}>Token Details:</h5>
            
            <div style={{ marginBottom: '10px' }}>
              <strong>Access Token:</strong>
              <p style={{ 
                wordBreak: 'break-all', 
                fontSize: '11px',
                fontFamily: 'monospace',
                backgroundColor: '#f5f5f5',
                padding: '8px',
                borderRadius: '3px',
                maxHeight: '100px',
                overflow: 'auto',
                marginTop: '5px'
              }}>
                {tokenData.access_token}
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '13px' }}>
              <div>
                <strong>Token Type:</strong> {tokenData.token_type}
              </div>
              <div>
                <strong>Expires In:</strong> {tokenData.expires_in}s
              </div>
              <div>
                <strong>Scope:</strong> {tokenData.scope || 'N/A'}
              </div>
              <div>
                <strong>Refresh Token:</strong> {tokenData.refresh_token ? '✓ Available' : 'N/A'}
              </div>
            </div>

            {tokenData.appkey && (
              <div style={{ marginTop: '10px' }}>
                <strong>App Key:</strong>
                <p style={{ 
                  fontSize: '11px',
                  fontFamily: 'monospace',
                  backgroundColor: '#f5f5f5',
                  padding: '8px',
                  borderRadius: '3px',
                  marginTop: '5px',
                  wordBreak: 'break-all'
                }}>
                  {tokenData.appkey}
                </p>
              </div>
            )}

            <div style={{ 
              marginTop: '15px', 
              padding: '10px', 
              backgroundColor: '#e8f5e9',
              borderRadius: '4px',
              fontSize: '12px',
              color: '#2e7d32'
            }}>
              ✅ Token fetched successfully from Kronos API
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
