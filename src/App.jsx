import { useEffect, useState } from 'react'
import { AuthenticatedTemplate, UnauthenticatedTemplate, useMsal } from "@azure/msal-react";
import { loginRequest } from "./authConfig";
import { SignInButton } from "./components/SignInButton";
import { SignOutButton } from "./components/SignOutButton";
import { SharePointTest } from "./components/SharePointTest";
import { KronosToken } from "./components/KronosToken";
import { CustomAttributesCheck } from "./components/CustomAttributesCheck";
import { IdTokenClaims } from "./components/IdTokenClaims";
import { ExtensionAttributes } from "./components/ExtensionAttributes";
import { AccountDetails } from "./components/AccountDetails";
import { GraphExtensionAttributes } from "./components/GraphExtensionAttributes";
import { SamlAuth } from "./components/SamlAuth";
import { KronosApiToken } from "./components/KronosApiToken";
import { callMsGraph, getEmployeeId } from "./graph";
import './App.css'

function ProfileContent() {
  const { instance, accounts } = useMsal();
  const [graphData, setGraphData] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [employeeData, setEmployeeData] = useState(null);

  const name = accounts[0] && accounts[0].name;

  useEffect(() => {
    const request = {
      ...loginRequest,
      account: accounts[0]
    };

    instance.acquireTokenSilent(request).then((response) => {
      setAccessToken(response.accessToken);
      callMsGraph(response.accessToken).then(response => setGraphData(response));
      getEmployeeId(response.accessToken).then(response => setEmployeeData(response));
    }).catch((e) => {
      instance.acquireTokenRedirect(request);
    });
  }, [instance, accounts]);

  return (
    <>
      <h5 className="card-title">Welcome {name}</h5>
      {graphData ?
        <div className="profile-data">
          <p><strong>First Name: </strong> {graphData.givenName}</p>
          <p><strong>Last Name: </strong> {graphData.surname}</p>
          <p><strong>Email: </strong> {graphData.userPrincipalName}</p>
          <p><strong>Id: </strong> {graphData.id}</p>
          {employeeData && employeeData.employeeId && (
            <p style={{ 
              padding: '10px', 
              backgroundColor: '#e8f5e9', 
              borderRadius: '4px',
              border: '2px solid #4caf50',
              fontWeight: 'bold',
              color: '#2e7d32'
            }}>
              <strong>👤 Employee ID: </strong> {employeeData.employeeId}
            </p>
          )}
          {employeeData && !employeeData.employeeId && (
            <p style={{ 
              padding: '10px', 
              backgroundColor: '#fff3e0', 
              borderRadius: '4px',
              border: '2px solid #ff9800',
              fontSize: '13px',
              color: '#e65100'
            }}>
              ⚠️ Employee ID not found in Azure AD profile
            </p>
          )}
          
          <div style={{ 
            marginTop: '20px', 
            padding: '15px', 
            backgroundColor: '#f0f0f0', 
            borderRadius: '8px',
            border: '2px solid #0078d4'
          }}>
            <h4 style={{ marginTop: 0, color: '#0078d4' }}>🔐 SSO Access Token</h4>
            <p style={{ 
              wordBreak: 'break-all', 
              fontSize: '12px',
              fontFamily: 'monospace',
              backgroundColor: '#fff',
              padding: '10px',
              borderRadius: '4px',
              maxHeight: '150px',
              overflow: 'auto'
            }}>
              {accessToken}
            </p>
            <p style={{ fontSize: '11px', color: '#666', marginBottom: 0 }}>
              ✅ Token acquired successfully - Use this for API authentication
            </p>
          </div>
          
          <ExtensionAttributes />
          <KronosApiToken />
          <SamlAuth />
          <GraphExtensionAttributes />
          <AccountDetails />
          <IdTokenClaims />
          <SharePointTest />
          <KronosToken />
          <CustomAttributesCheck />
        </div>
        :
        <p>You are signed in! Fetching profile and SSO token...</p>
      }
    </>
  );
}

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>MSAL React SSO</h1>
        <div className="card">
          <AuthenticatedTemplate>
            <ProfileContent />
            <SignOutButton />
          </AuthenticatedTemplate>
          <UnauthenticatedTemplate>
            <p>Please sign-in to see your profile information.</p>
            <SignInButton />
          </UnauthenticatedTemplate>
        </div>
      </header>
    </div>
  );
}

export default App
