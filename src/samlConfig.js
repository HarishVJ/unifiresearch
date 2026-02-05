// SAML Configuration for Azure AD
export const samlConfig = {
  // Azure AD SAML endpoints
  entryPoint: "https://login.microsoftonline.com/2d3eb0f7-88b2-45e2-8569-2516fcce5e83/saml2",
  issuer: "c031aeca-995c-4b75-a0e5-1ebef2580238", // Your app's client ID
  callbackUrl: "http://localhost:4000/saml/callback",
  
  // Azure AD OAuth token endpoint for SAML assertion exchange
  tokenEndpoint: "https://login.microsoftonline.com/2d3eb0f7-88b2-45e2-8569-2516fcce5e83/oauth2/v2.0/token",
  
  // Client credentials
  clientId: "c031aeca-995c-4b75-a0e5-1ebef2580238",
  
  // Scopes to request
  scope: "https://graph.microsoft.com/.default"
};

// SAML Assertion to OAuth Token Exchange
export const exchangeSamlForOAuth = async (samlAssertion) => {
  const params = new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:saml1_1-bearer',
    assertion: samlAssertion,
    client_id: samlConfig.clientId,
    scope: samlConfig.scope,
    requested_token_use: 'on_behalf_of'
  });

  try {
    const response = await fetch(samlConfig.tokenEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: params.toString()
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Token exchange failed: ${JSON.stringify(errorData)}`);
    }

    const tokenData = await response.json();
    
    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ SAML to OAuth Token Exchange Successful');
    console.log('═══════════════════════════════════════════════════════');
    console.log('Access Token:', tokenData.access_token);
    console.log('Token Type:', tokenData.token_type);
    console.log('Expires In:', tokenData.expires_in);
    console.log('═══════════════════════════════════════════════════════');
    
    return tokenData;
  } catch (error) {
    console.error('Error exchanging SAML for OAuth token:', error);
    throw error;
  }
};
