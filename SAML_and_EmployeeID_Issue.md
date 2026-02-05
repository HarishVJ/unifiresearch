# SSO Integration Issues - Employee ID & SAML Authentication

## Issue Summary
Unable to retrieve Employee ID (Attribute14_EmpId/Attribute14) through current MSAL authentication, and SAML authentication is not configured.

---

## 1. Employee ID (Attribute14_EmpId) Not Available

### Current Situation:
- ✅ MSAL authentication working successfully
- ✅ Microsoft Graph API accessible
- ❌ Employee ID (Attribute14_EmpId/Attribute14) not present in ID token claims
- ❌ Employee ID not available via Microsoft Graph API calls
- ✅ Other users in the organization have this attribute populated

### Root Cause:
- Employee ID field is not populated in my Azure AD user profile
- Attribute14/Attribute15 are custom extension attributes that require admin configuration

### What We Need from Client/Admin:

**Option 1: Populate Employee ID in Azure AD (Recommended)**
- Add Employee ID to my Azure AD user profile in the `employeeId` field
- Populate `extensionAttribute14` or `extensionAttribute15` with my employee ID
- Configure optional claims in App Registration to include these attributes in ID token

**Option 2: Configure Custom Claims Mapping**
- Map employee ID to a custom claim in Azure AD App Registration
- Add claim to Token Configuration → Optional Claims → ID token
- Include: `employeeId`, `extension_Attribute14`, `extension_Attribute15`

**Option 3: Grant Directory.Read.All Permission**
- Grant `Directory.Read.All` permission to the application
- Requires admin consent
- Allows reading extended user properties via Microsoft Graph API

---

## 2. SAML Authentication Not Working

### Error Received:
```
AADSTS750054: SAMLRequest or SAMLResponse must be present as query 
string parameters in HTTP request for SAML Redirect binding.
```

### Root Cause:
- Azure AD requires proper SAML configuration that cannot be done from client-side only
- Current app is registered as OAuth/OIDC application, not SAML Enterprise Application
- SAML requires signed requests with proper certificates

### What We Need from Client/Admin to Enable SAML:

**Azure AD Configuration Required:**
1. **Create Enterprise Application for SAML SSO**
   - Set up new Enterprise Application (not App Registration)
   - Configure SAML-based sign-on
   - Upload SAML signing certificate

2. **Configure SAML Settings:**
   - Entity ID/Identifier: `c031aeca-995c-4b75-a0e5-1ebef2580238`
   - Reply URL (ACS): `http://localhost:3000/saml/callback` (dev) or production URL
   - Sign-on URL: Application URL
   - Configure claims mapping for employee ID

3. **Certificate Management:**
   - Generate and upload SAML signing certificate
   - Configure certificate for assertion signing
   - Provide certificate to development team

4. **Backend Service Setup:**
   - SAML requires server-side request signing
   - Cannot be implemented purely in React frontend
   - Need backend service (Node.js/Python) to:
     - Generate signed SAML AuthnRequests
     - Validate SAML responses
     - Handle assertion consumer service (ACS) endpoint

---

## 3. Current Working Solution

### What's Working:
- ✅ MSAL OAuth 2.0 / OpenID Connect authentication
- ✅ Microsoft Graph API access
- ✅ ID token with standard claims (name, email, oid, etc.)
- ✅ Access to user profile data

### What's Missing:
- ❌ Employee ID in token claims
- ❌ Extension attributes (Attribute14/15)

---

## 4. Recommended Path Forward

### Immediate Solution (Fastest):
**Populate Employee ID in Azure AD user profile**
- Admin adds employee ID to my account
- Configure optional claims to include in ID token
- No code changes needed
- Works with existing MSAL implementation

### Alternative Solution:
**Grant Directory.Read.All permission**
- Admin grants permission in Azure AD
- User consents to permission
- Fetch employee ID via Graph API
- Minimal code changes

### Long-term Solution (If SAML Required):
**Full SAML SSO Setup**
- Create Enterprise Application
- Set up backend service for SAML handling
- Configure certificates and signing
- Implement ACS endpoint
- Estimated effort: 2-3 weeks

---

## 5. Information Needed from Client

Please provide:
1. **My Employee ID** - So it can be added to my Azure AD profile
2. **Admin Access** - To configure optional claims or grant permissions
3. **SAML Requirement** - Is SAML authentication mandatory, or can we use MSAL?
4. **Timeline** - When is employee ID access required?
5. **Environment** - Production URL for SAML configuration (if needed)

---

## 6. Technical Details

### Current App Configuration:
- **Client ID:** c031aeca-995c-4b75-a0e5-1ebef2580238
- **Tenant ID:** 2d3eb0f7-88b2-45e2-8569-2516fcce5e83
- **Authentication:** MSAL (OAuth 2.0 / OIDC)
- **Scopes:** User.Read, profile, openid, email

### Missing Attributes:
- `employeeId`
- `Attribute14_EmpId` / `Attribute14`
- `Attribute15`
- `onPremisesExtensionAttributes.extensionAttribute14`
- `onPremisesExtensionAttributes.extensionAttribute15`

---

## Contact
For questions or to provide the required information, please contact the development team.
