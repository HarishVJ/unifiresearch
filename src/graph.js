import { graphConfig } from "./authConfig";

/**
 * Attaches a given access token to a Microsoft Graph API call. Returns information from the API call.
 * @param accessToken 
 */
export async function callMsGraph(accessToken) {
    const headers = new Headers();
    const bearer = `Bearer ${accessToken}`;

    headers.append("Authorization", bearer);

    const options = {
        method: "GET",
        headers: headers
    };

    return fetch(graphConfig.graphMeEndpoint, options)
        .then(response => response.json())
        .catch(error => console.log(error));
}

export async function getEmployeeId(accessToken) {
    const headers = new Headers();
    const bearer = `Bearer ${accessToken}`;

    headers.append("Authorization", bearer);

    const options = {
        method: "GET",
        headers: headers
    };

    return fetch(`${graphConfig.graphMeEndpoint}?$select=employeeId,displayName,mail,userPrincipalName`, options)
        .then(response => response.json())
        .catch(error => console.log(error));
}

export async function getExtensionAttributes(accessToken) {
    const headers = new Headers();
    const bearer = `Bearer ${accessToken}`;

    headers.append("Authorization", bearer);

    const options = {
        method: "GET",
        headers: headers
    };

    return fetch(`${graphConfig.graphMeEndpoint}?$select=id,displayName,mail,userPrincipalName,employeeId,onPremisesExtensionAttributes`, options)
        .then(response => response.json())
        .catch(error => console.log(error));
}

export async function getAllUserProperties(accessToken) {
    const headers = new Headers();
    const bearer = `Bearer ${accessToken}`;

    headers.append("Authorization", bearer);

    const options = {
        method: "GET",
        headers: headers
    };

    // Try to fetch all possible user properties including extension attributes
    const selectParams = [
        'id', 'displayName', 'givenName', 'surname', 'mail', 'userPrincipalName',
        'employeeId', 'employeeHireDate', 'employeeType', 'jobTitle', 'department',
        'companyName', 'officeLocation', 'mobilePhone', 'businessPhones',
        'onPremisesExtensionAttributes', 'onPremisesSamAccountName', 
        'onPremisesDistinguishedName', 'onPremisesUserPrincipalName'
    ].join(',');

    console.log('🔍 Fetching all user properties from Graph API...');
    console.log('Select parameters:', selectParams);

    return fetch(`${graphConfig.graphMeEndpoint}?$select=${selectParams}`, options)
        .then(response => {
            console.log('Graph API Response Status:', response.status);
            return response.json();
        })
        .then(data => {
            console.log('═══════════════════════════════════════════════════════');
            console.log('📊 GRAPH API USER DATA:');
            console.log('═══════════════════════════════════════════════════════');
            console.log(data);
            console.log('═══════════════════════════════════════════════════════');
            
            // Search for Attribute14 in the response
            if (data.onPremisesExtensionAttributes) {
                console.log('🔎 onPremisesExtensionAttributes found:');
                console.log(data.onPremisesExtensionAttributes);
                
                // Check each extension attribute
                for (let i = 1; i <= 15; i++) {
                    const attrKey = `extensionAttribute${i}`;
                    if (data.onPremisesExtensionAttributes[attrKey]) {
                        console.log(`✅ ${attrKey}:`, data.onPremisesExtensionAttributes[attrKey]);
                    }
                }
            }
            
            return data;
        })
        .catch(error => {
            console.error('Error fetching user properties:', error);
            return error;
        });
}
