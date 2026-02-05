# SSO Implementation Design Document

## Overview
This document outlines the design and flow of the Single Sign-On (SSO) implementation for the Unifi React application. The solution leverages the Microsoft Authentication Library (MSAL) for React (`@azure/msal-react`) to authenticate users against Microsoft Entra ID (formerly Azure AD) and access Microsoft Graph API.

## Architecture

```mermaid
graph TD
    User[User] -->|Access| App[React Application]
    App -->|Uses| MSAL[MSAL.js Provider]
    MSAL -->|Auth Request| AAD[Microsoft Entra ID]
    AAD -->|Tokens| MSAL
    App -->|Access Token| API[Microsoft Graph API]
    API -->|Data| App
```

## Authentication Flow

The application uses the **Authorization Code Flow with PKCE** (Proof Key for Code Exchange), which is the recommended security standard for Single Page Applications (SPAs).

```mermaid
sequenceDiagram
    participant User
    participant App as React App
    participant MSAL as MSAL Service
    participant AAD as Microsoft Identity
    participant Graph as Ms Graph API

    Note over User, App: Login Phase
    User->>App: Clicks "Sign In"
    App->>MSAL: loginRedirect()
    MSAL->>AAD: Redirect to Login Page
    Note right of AAD: User enters credentials
    AAD->>App: Redirect back with Auth Code
    App->>MSAL: Handle Redirect Promise
    MSAL->>AAD: Exchange Code for Tokens
    AAD->>MSAL: Return ID Token & Access Token
    MSAL->>App: Set Active Account
    
    Note over User, App: Data Access Phase
    User->>App: View Profile
    App->>MSAL: acquireTokenSilent()
    MSAL->>AAD: Token Refresh (if needed)
    AAD->>MSAL: Valid Access Token
    App->>Graph: Call Graph API (Bearer Token)
    Graph->>App: Return User Profile Data
    App->>User: Display Profile Info
```

## Component Design

### 1. Configuration (`authConfig.js`)
*   **Purpose**: Centralizes MSAL configuration.
*   **Key Settings**:
    *   `clientId`: Application ID from Azure Portal.
    *   `authority`: Tenant-specific endpoint (or common).
    *   `redirectUri`: Callback URL (e.g., `http://localhost:5174`).
    *   `cacheLocation`: Configured to `sessionStorage` to balance security and UX.

### 2. Initialization (`main.jsx`)
*   **Role**: Application Entry Point.
*   **Logic**:
    *   Initializes `PublicClientApplication` with the config.
    *   Handles the `redirectPromise` to process the auth code after the user returns from Azure AD.
    *   Wraps the root `App` component with `MsalProvider` to expose the authentication context globally.

### 3. Application Logic (`App.jsx`)
*   **Role**: Main layout and auth state orchestration.
*   **Key Components**:
    *   `AuthenticatedTemplate`: Renders child components only when a user **is** logged in (e.g., `ProfileContent`, `SignOutButton`).
    *   `UnauthenticatedTemplate`: Renders child components only when a user **is not** logged in (e.g., `SignInButton`).
    *   `ProfileContent`: A component that demonstrates calling a protected API. It acquires an access token silently (`acquireTokenSilent`) and calls the Graph API.

### 4. Auth Components
*   **`SignInButton.jsx`**: 
    *   Provides a button to trigger login.
    *   Supports both `loginPopup` and `loginRedirect` (currently configured for redirect).
*   **`SignOutButton.jsx`**: 
    *   Provides a button to trigger logout.
    *   Clears the local cache and redirects the user to the Azure AD logout endpoint.

## API Integration (`graph.js`)
*   **Function**: `callMsGraph(accessToken)`
*   **Details**: 
    *   A lightweight wrapper for the native `fetch` API.
    *   Automatically appends the `Authorization: Bearer <token>` header.
    *   Targets `https://graph.microsoft.com/v1.0/me` to fetch the logged-in user's profile.

## Security Considerations
*   **Token Storage**: Tokens are stored in `sessionStorage` by default, which means they are cleared when the browser tab is closed. This is more secure than `localStorage` for XSS protection but requires re-login on new tabs (unless SSO cookie is present).
*   **Scopes**: The app currently requests `User.Read` which is the minimum privilege required to read the user's profile.
*   **PKCE**: Automatically handled by MSAL.js 2.0+ to prevent authorization code interception attacks.
