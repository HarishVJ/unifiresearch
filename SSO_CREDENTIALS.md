# Azure AD SSO Credentials Configuration

## Updated Configuration

The SSO configuration has been updated with Azure AD credentials.

⚠️ **Note**: Actual credentials should be stored in `.env` file (not committed to git).

- **Client ID**: Configured in `src/authConfig.js`
- **Tenant ID**: Configured in `src/authConfig.js`
- **Client Secret**: Store in `.env` file only (for backend use)

## Files Updated

1. **`src/authConfig.js`** - Updated MSAL configuration with new Client ID and Tenant ID
2. **`src/samlConfig.js`** - Updated SAML configuration with new Client ID and Tenant ID
3. **`.env.example`** - Created template for environment variables

## Setup Instructions

### 1. Create Local Environment File

Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

The `.env` file is already in `.gitignore` to prevent committing sensitive credentials.

### 2. Environment Variables

If you want to use environment variables instead of hardcoded values, update your configuration files to use:
- `import.meta.env.VITE_CLIENT_ID`
- `import.meta.env.VITE_TENANT_ID`
- `import.meta.env.VITE_CLIENT_SECRET`

### 3. Azure AD App Registration

Ensure your Azure AD app registration has:
- **Redirect URI**: `http://localhost:4000` (or your production URL)
- **API Permissions**: User.Read, User.ReadBasic.All, Directory.Read.All
- **Authentication**: Single-page application (SPA) enabled

### 4. Client Secret Usage

⚠️ **Security Note**: The client secret should only be used in backend/server-side code, not in frontend JavaScript. For browser-based authentication, use the MSAL implicit flow or authorization code flow with PKCE.

## Current Configuration

The application is configured for:
- **Redirect URI**: `http://localhost:4000`
- **SAML Callback**: `http://localhost:4000/saml/callback`
- **Authority**: `https://login.microsoftonline.com/2d3eb0f7-88b2-45e2-8569-2516fcce5e83`

## Next Steps

1. Copy `.env.example` to `.env`
2. Verify Azure AD app registration settings match the redirect URIs
3. Test the SSO login flow
4. Update production environment variables when deploying
