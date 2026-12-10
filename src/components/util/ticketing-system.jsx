// https://support.atlassian.com/jira-service-management-cloud/docs/available-custom-fields-for-team-managed-service-projects/
import {useUser} from "../../contexts/UserContext.jsx";
import {Link} from "react-router-dom";
import React from "react";

const JSM_ticket_summary_text_limit = 255;
const JSM_ticket_description_text_limit = 2000;

const JSM_ticket_description_variable_text_limit = 500;

export function ResourcePermissionTicketUrl({resource, resourceGroup, roles, children}) {
    const summary = `Request permission for ${resourceGroup.group_descriptive_name} Resource Group (for ${resource.short_name})`;
    const description = `
I am a staff working/collaborating with ACCESS Resource Integration workflows. Permission to the **${resourceGroup.group_descriptive_name}** resource group is required to continue work on the specific **${resource.short_name}** resource roadmap. The specific page I’m looking at is linked below.

   <-- please include more information here -->

**Integration Dashboard Web Application URL**: ${window.location.href}

**Resource Group**: ${resourceGroup.group_descriptive_name} (${resourceGroup.info_groupid})

**Resource**: ${resource.short_name} (${resource.info_resourceid})

**Requested Role**: ${getRolesListString(roles)} (either one of the roles)

**Timestamp**: ${new Date().toString()}`;

    return <InternalACCESSResourceProviderRequestUrl summary={summary} description={description}>
        {children}
    </InternalACCESSResourceProviderRequestUrl>;
}

export function ApiRequestFailingTicketUrl({error, children}) {
    // const requestUrl = error.config?.url || 'Unknown';
    // const requestUrl = error.request?.responseURL || 'Unknown';
    const requestUrl = error.config?.baseURL
        ? `${error.config.baseURL.replace(/\/$/, '')}/${error.config.url.replace(/^\//, '')}`
        : error.config.url;

    const requestMethod = error.config?.method?.toUpperCase() || 'Unknown';
    const requestBody = JSON.stringify(error.config?.body || {}, null, 2);
    const requestParams = JSON.stringify(error.config?.params || {}, null, 2);

    const responseStatusCode = error.response?.status || 'NETWORK_ERROR (No status code available)';
    const responseStatusText = error.response?.statusText || '';

    let response;

    const contentType = error.response?.headers ? error.response?.headers['content-type'] : null;
    if (contentType?.includes('text/html')) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(error.response.data, 'text/html');
        const plainText = doc.body.textContent || doc.body.innerText || "";

        response = plainText.trim().replaceAll(/[\n\r ]+/ig, " ");
    } else {
        response = JSON.stringify(error.response?.data || 'None (Connection failed or was blocked)');
    }

    const summary = `[Bug] Integration Dashboard ${responseStatusCode} Error - API Request Failure`;
    const description = `
I am a staff member working/collaborating with the Integration Dashboard. I’m unable to continue my work because some parts of the application are experiencing errors due to failing API requests returning ${responseStatusCode} ${responseStatusText}  status codes.

   <-- please include more information here -->

**Integration Dashboard Web Application URL**: ${window.location.href}

**Failing API Request**: ${requestMethod} ${requestUrl}

**Status Code**: ${responseStatusCode} ${responseStatusText} 

**Params**: ${requestParams.substring(0, JSM_ticket_description_variable_text_limit)}

**Body**: ${requestBody.substring(0, JSM_ticket_description_variable_text_limit)}

**Response**: ${response.substring(0, JSM_ticket_description_variable_text_limit)}

**Error Stack**: ${error.stack.substring(0, JSM_ticket_description_variable_text_limit)}

**Timestamp**: ${new Date().toString()}`;

    return <InternalACCESSResourceProviderRequestUrl summary={summary} description={description}>
        {children}
    </InternalACCESSResourceProviderRequestUrl>;
}

export function ApplicationErrorTicketUrl({error, children}) {
    const summary = `[Bug] Integration Dashboard Application Error`;
    const description = `
I am a staff member working/collaborating with the Integration Dashboard. I’m unable to continue my work because some parts of the application are experiencing errors.

   <-- please include more information here -->

**Integration Dashboard Web Application URL**: ${window.location.href}

**Error Stack**: ${error.stack.substring(0, JSM_ticket_description_variable_text_limit)}

**Timestamp**: ${new Date().toString()}`;

    return <InternalACCESSResourceProviderRequestUrl summary={summary} description={description}>
        {children}
    </InternalACCESSResourceProviderRequestUrl>;
}

// export const JSM_TICKET_TEMPLATE = {
//     RESOURCE_PERMISSION: getResourcePermissionTicketObject,
//     API_REQUEST_FAILING: getApiRequestFailingTicketObject,
//     APPLICATION_ERROR: getApplicationErrorTicketObject
// };

function getRolesListString(roles) {
    if (!roles) return "NA";

    let rolesString = "";
    for (const roleIndex in roles) {
        if (roleIndex > roles.length - 1) rolesString += ", OR ";
        else if (roleIndex > 0) rolesString += ", ";
        rolesString += roles[roleIndex];
    }

    return rolesString;
}


function InternalACCESSResourceProviderRequestUrl({summary, description, children}) {

    const {getCurrentUserInfo} = useUser()

    const currentUserInfo = getCurrentUserInfo();

    let ticketCreationUrl = "https://access-ci.atlassian.net/servicedesk/customer/portal/2/group/3/create/32";

    summary = encodeURIComponent(summary);
    summary = summary.substring(0, JSM_ticket_summary_text_limit);

    description = encodeURIComponent(description);
    description = description.trim().replace(/\n/g, '\n ');
    description = description.replace(/%2A%2A/g, '**');
    description = description.substring(0, JSM_ticket_description_text_limit);

    ticketCreationUrl += `?summary=${summary}&description=${description}`;
    ticketCreationUrl += "&customfield_10116=11129" // "ACCESS Operational Support Issues" --> "Resource Integration"

    if (currentUserInfo) {
        let reporter = encodeURIComponent(currentUserInfo.email).substring(0, 50);
        ticketCreationUrl += `&reporter=${reporter}`; // Reporter

        let ACCESSID = encodeURIComponent(currentUserInfo.username).substring(0, 50);
        ticketCreationUrl += `&customfield_10103=${ACCESSID}`; // ACCESS ID

        let name = encodeURIComponent(currentUserInfo.first_name + " " + currentUserInfo.last_name).substring(0, 50);
        ticketCreationUrl += `&customfield_10108=${name}`; // Reporter's Name
    }

    const linkLabel = children ? children : "Internal ACCESS ticket";

    return <Link className="btn btn-link" target="_blank" to={ticketCreationUrl}>{linkLabel}</Link>
}