export const msalConfig = {
    auth: {
        clientId: "c031aeca-995c-4b75-a0e5-1ebef2580238",
        authority: "https://login.microsoftonline.com/2d3eb0f7-88b2-45e2-8569-2516fcce5e83",
        redirectUri: "http://localhost:4000",
    },
    cache: {
        cacheLocation: "sessionStorage", // This configures where your cache will be stored
        storeAuthStateInCookie: false, // Set this to "true" if you are having issues on IE11 or Edge
    },
};

// Add scopes here for ID token to be used at Microsoft identity platform endpoints.
export const loginRequest = {
    scopes: ["User.Read"]
};

// SharePoint-specific request - will be requested separately when user clicks SharePoint button
export const sharePointRequest = {
    scopes: ["https://deltaglobalservices.sharepoint.com/AllSites.Read"]
};

// Extended user profile request - includes all user properties and extension attributes
export const extendedProfileRequest = {
    scopes: ["User.Read", "User.ReadBasic.All", "Directory.Read.All"]
};

// Add the endpoints here for Microsoft Graph API services you'd like to use.
export const graphConfig = {
    graphMeEndpoint: "https://graph.microsoft.com/v1.0/me",
    sharePointSite: "https://deltaglobalservices.sharepoint.com/teams/Unifi-AI"
};
