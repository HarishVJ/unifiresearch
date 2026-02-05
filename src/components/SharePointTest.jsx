import { useState } from 'react';
import { useMsal } from "@azure/msal-react";
import { sharePointRequest } from "../authConfig";

export function SharePointTest() {
    const { instance, accounts } = useMsal();
    const [testResult, setTestResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const sharePointUrl = "https://deltaglobalservices.sharepoint.com/teams/Unifi-AI";
    const listId = "a68f3a94-a7d9-4d9b-84d8-fd575bbb2b70";

    const testSharePointAccess = async () => {
        setLoading(true);
        setError(null);
        setTestResult(null);

        try {
            const request = {
                ...sharePointRequest,
                account: accounts[0]
            };

            const response = await instance.acquireTokenSilent(request);
            const accessToken = response.accessToken;

            const siteUrl = `${sharePointUrl}/_api/web/lists(guid'${listId}')/items?$top=1`;
            
            const apiResponse = await fetch(siteUrl, {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${accessToken}`,
                    "Accept": "application/json;odata=verbose"
                }
            });

            if (apiResponse.ok) {
                const data = await apiResponse.json();
                setTestResult({
                    success: true,
                    message: "✅ Successfully accessed SharePoint folder!",
                    details: `Found ${data.d?.results?.length || 0} items in the list`,
                    token: accessToken
                });
            } else {
                const errorText = await apiResponse.text();
                setError({
                    success: false,
                    message: "❌ Failed to access SharePoint folder",
                    status: apiResponse.status,
                    statusText: apiResponse.statusText,
                    details: errorText
                });
            }
        } catch (e) {
            setError({
                success: false,
                message: "❌ Error during authentication or API call",
                details: e.message
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ 
            marginTop: '30px', 
            padding: '20px', 
            border: '2px solid #107c10', 
            borderRadius: '8px',
            backgroundColor: '#f9f9f9'
        }}>
            <h3 style={{ color: '#107c10', marginTop: 0 }}>📁 SharePoint Access Test</h3>
            <p style={{ fontSize: '14px', color: '#666' }}>
                Click the button below to test access to the SharePoint folder
            </p>
            <p><strong>Target:</strong> Unifi-AI Team Site</p>
            <p><strong>List ID:</strong> <code style={{ 
                backgroundColor: '#e8e8e8', 
                padding: '2px 6px', 
                borderRadius: '3px',
                fontSize: '12px'
            }}>{listId}</code></p>
            
            <button 
                onClick={testSharePointAccess} 
                disabled={loading}
                style={{
                    padding: '12px 24px',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    backgroundColor: loading ? '#ccc' : '#107c10',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    transition: 'all 0.3s',
                    marginTop: '10px'
                }}
            >
                {loading ? '⏳ Testing SharePoint Access...' : '🔓 Login to SharePoint'}
            </button>

            {testResult && (
                <div style={{ 
                    marginTop: '20px', 
                    padding: '15px', 
                    backgroundColor: '#d4edda', 
                    border: '2px solid #107c10',
                    borderRadius: '6px'
                }}>
                    <h4 style={{ color: '#107c10', marginTop: 0 }}>{testResult.message}</h4>
                    <p><strong>Details:</strong> {testResult.details}</p>
                    <div style={{ marginTop: '15px' }}>
                        <h4 style={{ color: '#107c10' }}>🔐 SharePoint Access Token</h4>
                        <p style={{ 
                            fontSize: '12px', 
                            wordBreak: 'break-all',
                            fontFamily: 'monospace',
                            backgroundColor: '#fff',
                            padding: '10px',
                            borderRadius: '4px',
                            border: '1px solid #c3e6cb',
                            maxHeight: '150px',
                            overflow: 'auto'
                        }}>
                            {testResult.token}
                        </p>
                    </div>
                </div>
            )}

            {error && (
                <div style={{ 
                    marginTop: '20px', 
                    padding: '15px', 
                    backgroundColor: '#f8d7da', 
                    border: '1px solid #f5c6cb',
                    borderRadius: '4px'
                }}>
                    <h4>{error.message}</h4>
                    {error.status && <p><strong>Status:</strong> {error.status} - {error.statusText}</p>}
                    <p><strong>Details:</strong> {error.details}</p>
                    <p style={{ fontSize: '12px', marginTop: '10px' }}>
                        <strong>Note:</strong> Make sure the Azure AD app has the required API permissions:
                        <ul>
                            <li>Sites.Read.All</li>
                            <li>Files.Read.All</li>
                            <li>SharePoint delegated permissions</li>
                        </ul>
                    </p>
                </div>
            )}
        </div>
    );
}
