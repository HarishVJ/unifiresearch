import { useState, useEffect } from 'react';
import { samlConfig, exchangeSamlForOAuth } from '../samlConfig';

export const SamlAuth = () => {
  const [samlAssertion, setSamlAssertion] = useState('');
  const [oauthToken, setOauthToken] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Check if we have a SAML response in URL (after redirect from IdP)
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const samlResponse = urlParams.get('SAMLResponse');
    
    if (samlResponse) {
      console.log('SAML Response received:', samlResponse);
      setSamlAssertion(samlResponse);
      // Optionally auto-exchange
      // handleTokenExchange(samlResponse);
    }
  }, []);

  const generateSamlRequest = () => {
    // Generate a basic SAML AuthnRequest XML
    const samlRequest = `<?xml version="1.0" encoding="UTF-8"?>
<samlp:AuthnRequest xmlns:samlp="urn:oasis:names:tc:SAML:2.0:protocol"
                    xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion"
                    ID="_${generateId()}"
                    Version="2.0"
                    IssueInstant="${new Date().toISOString()}"
                    Destination="${samlConfig.entryPoint}"
                    AssertionConsumerServiceURL="${samlConfig.callbackUrl}">
  <saml:Issuer>${samlConfig.issuer}</saml:Issuer>
  <samlp:NameIDPolicy Format="urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress" AllowCreate="true"/>
</samlp:AuthnRequest>`;

    // Base64 encode the SAML request
    const encodedRequest = btoa(samlRequest);
    return encodedRequest;
  };

  const generateId = () => {
    return 'id_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
  };

  const initiateSamlLogin = () => {
    setError('⚠️ SAML authentication requires proper Azure AD configuration. This is a demonstration of the flow. For production use, you need to:\n\n1. Configure SAML SSO in Azure AD Enterprise Applications\n2. Set up proper SAML certificates\n3. Configure Reply URLs and Entity IDs\n4. Use a backend service to handle SAML requests\n\nFor now, please use the MSAL authentication (already working) or manually paste a SAML assertion if you have one from another source.');
    
    console.log('SAML Login Info:');
    console.log('Entry Point:', samlConfig.entryPoint);
    console.log('Issuer:', samlConfig.issuer);
    console.log('Callback URL:', samlConfig.callbackUrl);
    
    // Generate SAML request for demonstration
    const samlRequest = generateSamlRequest();
    console.log('Generated SAML Request (Base64):', samlRequest);
    
    // In a real implementation, you would redirect with the SAML request
    // const redirectUrl = `${samlConfig.entryPoint}?SAMLRequest=${encodeURIComponent(samlRequest)}&RelayState=${encodeURIComponent(window.location.href)}`;
    // window.location.href = redirectUrl;
  };

  const handleTokenExchange = async (assertion = samlAssertion) => {
    if (!assertion) {
      setError('No SAML assertion available. Please provide a SAML assertion.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      console.log('Exchanging SAML assertion for OAuth token...');
      const tokenData = await exchangeSamlForOAuth(assertion);
      setOauthToken(tokenData);

      // Fetch user data with the OAuth token
      await fetchUserData(tokenData.access_token);
    } catch (err) {
      setError(err.message);
      console.error('Token exchange error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserData = async (accessToken) => {
    try {
      console.log('Fetching user data from Graph API...');
      
      const response = await fetch('https://graph.microsoft.com/v1.0/me', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Graph API error: ${response.status}`);
      }

      const data = await response.json();
      
      console.log('═══════════════════════════════════════════════════════');
      console.log('📊 USER DATA FROM GRAPH API (via SAML OAuth):');
      console.log('═══════════════════════════════════════════════════════');
      console.log(data);
      console.log('═══════════════════════════════════════════════════════');
      
      setUserData(data);

      // Try to fetch extension attributes
      await fetchExtensionAttributes(accessToken);
    } catch (err) {
      console.error('Error fetching user data:', err);
    }
  };

  const fetchExtensionAttributes = async (accessToken) => {
    try {
      const selectParams = 'id,displayName,mail,userPrincipalName,employeeId,onPremisesExtensionAttributes';
      
      const response = await fetch(`https://graph.microsoft.com/v1.0/me?$select=${selectParams}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        console.warn('Could not fetch extension attributes:', response.status);
        return;
      }

      const data = await response.json();
      
      console.log('═══════════════════════════════════════════════════════');
      console.log('🔍 EXTENSION ATTRIBUTES (via SAML OAuth):');
      console.log('═══════════════════════════════════════════════════════');
      console.log(data);
      
      if (data.onPremisesExtensionAttributes) {
        console.log('onPremisesExtensionAttributes:', data.onPremisesExtensionAttributes);
        
        // Check for Attribute14/15
        for (let i = 1; i <= 15; i++) {
          const attrKey = `extensionAttribute${i}`;
          if (data.onPremisesExtensionAttributes[attrKey]) {
            console.log(`✅ ${attrKey}:`, data.onPremisesExtensionAttributes[attrKey]);
          }
        }
      }
      
      console.log('═══════════════════════════════════════════════════════');
      
      // Merge extension data with user data
      setUserData(prev => ({ ...prev, ...data }));
    } catch (err) {
      console.error('Error fetching extension attributes:', err);
    }
  };

  return (
    <div style={{ 
      marginTop: '20px', 
      padding: '15px', 
      backgroundColor: '#fff3e0', 
      borderRadius: '8px',
      border: '2px solid #ff9800'
    }}>
      <h4 style={{ marginTop: 0, color: '#e65100' }}>🔐 SAML Authentication with OAuth Token Exchange</h4>
      
      <p style={{ fontSize: '13px', color: '#666', marginBottom: '15px' }}>
        Use SAML for authentication, then exchange the SAML assertion for an OAuth access token 
        to call Microsoft Graph API and fetch user attributes including employee ID.
      </p>

      <div style={{ marginBottom: '15px' }}>
        <h5 style={{ marginTop: 0, color: '#333' }}>Step 1: SAML Authentication</h5>
        <button 
          onClick={initiateSamlLogin}
          style={{
            padding: '10px 20px',
            backgroundColor: '#ff9800',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 'bold',
            marginRight: '10px'
          }}
        >
          Initiate SAML Login
        </button>
        <p style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>
          This will redirect you to Azure AD SAML endpoint for authentication
        </p>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <h5 style={{ marginTop: 0, color: '#333' }}>Step 2: Manual SAML Assertion Input (Optional)</h5>
        <textarea
          value={samlAssertion}
          onChange={(e) => setSamlAssertion(e.target.value)}
          placeholder="Paste SAML assertion here (Base64 encoded)"
          style={{
            width: '100%',
            minHeight: '100px',
            padding: '10px',
            fontFamily: 'monospace',
            fontSize: '12px',
            borderRadius: '4px',
            border: '1px solid #ddd',
            resize: 'vertical'
          }}
        />
        <p style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
          If you have a SAML assertion from another source, paste it here
        </p>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <h5 style={{ marginTop: 0, color: '#333' }}>Step 3: Exchange for OAuth Token</h5>
        <button 
          onClick={() => handleTokenExchange()}
          disabled={loading || !samlAssertion}
          style={{
            padding: '10px 20px',
            backgroundColor: samlAssertion ? '#4caf50' : '#ccc',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: samlAssertion && !loading ? 'pointer' : 'not-allowed',
            fontSize: '14px',
            fontWeight: 'bold'
          }}
        >
          {loading ? 'Exchanging...' : 'Exchange SAML for OAuth Token'}
        </button>
      </div>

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

      {oauthToken && (
        <div style={{ marginTop: '15px' }}>
          <div style={{
            backgroundColor: '#e8f5e9',
            padding: '15px',
            borderRadius: '4px',
            border: '2px solid #4caf50',
            marginBottom: '15px'
          }}>
            <h5 style={{ marginTop: 0, color: '#2e7d32' }}>✅ OAuth Access Token Obtained</h5>
            <div style={{ marginBottom: '10px' }}>
              <strong>Token Type:</strong> {oauthToken.token_type}
            </div>
            <div style={{ marginBottom: '10px' }}>
              <strong>Expires In:</strong> {oauthToken.expires_in} seconds
            </div>
            <div>
              <strong>Access Token:</strong>
              <p style={{ 
                wordBreak: 'break-all', 
                fontSize: '11px',
                fontFamily: 'monospace',
                backgroundColor: '#fff',
                padding: '10px',
                borderRadius: '4px',
                maxHeight: '100px',
                overflow: 'auto',
                marginTop: '5px'
              }}>
                {oauthToken.access_token}
              </p>
            </div>
          </div>

          {userData && (
            <div style={{
              backgroundColor: '#fff',
              padding: '15px',
              borderRadius: '4px',
              border: '1px solid #ddd'
            }}>
              <h5 style={{ marginTop: 0, color: '#333' }}>👤 User Data from Graph API:</h5>
              
              <div style={{ display: 'grid', gap: '8px' }}>
                <div><strong>Name:</strong> {userData.displayName}</div>
                <div><strong>Email:</strong> {userData.mail || userData.userPrincipalName}</div>
                <div><strong>ID:</strong> {userData.id}</div>
                
                {userData.employeeId && (
                  <div style={{
                    padding: '10px',
                    backgroundColor: '#e3f2fd',
                    borderRadius: '4px',
                    border: '2px solid #2196f3',
                    marginTop: '10px'
                  }}>
                    <strong style={{ color: '#1976d2' }}>🆔 Employee ID:</strong> {userData.employeeId}
                  </div>
                )}

                {userData.onPremisesExtensionAttributes && (
                  <div style={{ marginTop: '10px' }}>
                    <strong>Extension Attributes:</strong>
                    <pre style={{
                      backgroundColor: '#f5f5f5',
                      padding: '10px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      overflow: 'auto',
                      marginTop: '5px'
                    }}>
                      {JSON.stringify(userData.onPremisesExtensionAttributes, null, 2)}
                    </pre>
                  </div>
                )}
              </div>

              <div style={{ 
                marginTop: '15px', 
                padding: '10px', 
                backgroundColor: '#e8eaf6',
                borderRadius: '4px',
                fontSize: '12px',
                color: '#3f51b5'
              }}>
                ℹ️ Check browser console for complete response data
              </div>
            </div>
          )}
        </div>
      )}

      <div style={{
        marginTop: '20px',
        padding: '15px',
        backgroundColor: '#e3f2fd',
        borderRadius: '4px',
        fontSize: '12px',
        color: '#1565c0'
      }}>
        <strong>📝 Note:</strong> SAML authentication requires proper configuration in Azure AD:
        <ul style={{ marginTop: '8px', marginBottom: 0, paddingLeft: '20px' }}>
          <li>SAML SSO must be enabled for your app</li>
          <li>Reply URLs must include your callback URL</li>
          <li>The app must support SAML 2.0 protocol</li>
          <li>For production, you'll need proper certificate configuration</li>
        </ul>
      </div>
    </div>
  );
};
