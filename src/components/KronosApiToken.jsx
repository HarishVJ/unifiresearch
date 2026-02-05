import { useState } from 'react';
import { useMsal } from "@azure/msal-react";

const kronosRequest = {
    // CRITICAL: Use the FULL URI from your "Expose an API" tab
    scopes: ["api://99ef5b9c-2c25-498b-b112-33e0cc66efeb/access_as_user"] 
};

export const useKronosApi = () => {
    const { instance, accounts } = useMsal();

    const getKronosToken = async () => {
        const request = {
            ...kronosRequest,
            account: accounts[0] // Uses the currently logged-in user
        };
        console.log("Request:", request);

        try {
            // This is where the "Silent" magic happens
            const response = await instance.acquireTokenSilent(request);
            console.log("Kronos Access Token:", response.accessToken);
            return response.accessToken;
        } catch (error) {
            // Fallback to popup if silent fails (e.g., session expired)
            console.warn("Silent token acquisition failed. Using popup.", error);
            const response = await instance.acquireTokenPopup(request);
            return response.accessToken;
        }
    };

    return { getKronosToken };
};

export const KronosApiToken = () => {
    const { getKronosToken } = useKronosApi();
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleGetToken = async () => {
        setLoading(true);
        setError(null);
        
        try {
            console.log('🔐 Acquiring Kronos API token...');
            console.log('Requested scopes:', kronosRequest.scopes);
            
            const accessToken = await getKronosToken();
            
            console.log('═══════════════════════════════════════════════════════');
            console.log('✅ KRONOS API TOKEN ACQUIRED');
            console.log('═══════════════════════════════════════════════════════');
            console.log('Token:', accessToken);
            console.log('═══════════════════════════════════════════════════════');
            
            setToken(accessToken);
        } catch (err) {
            console.error('Error acquiring Kronos token:', err);
            setError(err.message || 'Failed to acquire Kronos API token');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ 
            marginTop: '20px', 
            padding: '15px', 
            backgroundColor: '#fce4ec', 
            borderRadius: '8px',
            border: '2px solid #e91e63'
        }}>
            <h4 style={{ marginTop: 0, color: '#c2185b' }}>🔑 Kronos API Token (Custom Scope)</h4>
            
            <p style={{ fontSize: '13px', color: '#666', marginBottom: '15px' }}>
                Acquire access token with custom Kronos API scope: 
                <code style={{ 
                    backgroundColor: '#fff', 
                    padding: '2px 6px', 
                    borderRadius: '3px',
                    fontSize: '12px',
                    marginLeft: '5px'
                }}>
                    api://99ef5b9c-2c25-498b-b112-33e0cc66efeb/access_as_user
                </code>
            </p>

            <button 
                onClick={handleGetToken}
                disabled={loading}
                style={{
                    padding: '10px 20px',
                    backgroundColor: loading ? '#ccc' : '#e91e63',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    fontSize: '14px',
                    fontWeight: 'bold'
                }}
            >
                {loading ? 'Acquiring Token...' : 'Get Kronos API Token'}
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
                    <p style={{ fontSize: '12px', marginTop: '5px', marginBottom: 0 }}>
                        This may require admin consent for the Kronos API scope. 
                        Check console for details.
                    </p>
                </div>
            )}

            {token && (
                <div style={{ marginTop: '15px' }}>
                    <div style={{
                        backgroundColor: '#fff',
                        padding: '15px',
                        borderRadius: '4px',
                        border: '1px solid #ddd'
                    }}>
                        <h5 style={{ marginTop: 0, color: '#333' }}>✅ Kronos API Access Token:</h5>
                        
                        <div style={{
                            backgroundColor: '#f5f5f5',
                            padding: '10px',
                            borderRadius: '4px',
                            marginBottom: '10px',
                            wordBreak: 'break-all',
                            fontSize: '11px',
                            fontFamily: 'monospace',
                            maxHeight: '150px',
                            overflow: 'auto'
                        }}>
                            {token}
                        </div>

                        <div style={{ 
                            padding: '10px', 
                            backgroundColor: '#e8f5e9',
                            borderRadius: '4px',
                            fontSize: '12px',
                            color: '#2e7d32'
                        }}>
                            ✅ Token acquired successfully. Use this token to authenticate with Kronos API endpoints.
                        </div>
                    </div>
                </div>
            )}

            <div style={{
                marginTop: '15px',
                padding: '10px',
                backgroundColor: '#e3f2fd',
                borderRadius: '4px',
                fontSize: '12px',
                color: '#1565c0'
            }}>
                <strong>📝 Note:</strong> This token is scoped specifically for Kronos API access. 
                It uses the custom API scope configured in Azure AD App Registration under "Expose an API".
            </div>
        </div>
    );
};
