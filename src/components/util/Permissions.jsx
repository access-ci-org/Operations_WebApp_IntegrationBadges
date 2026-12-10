import {Outlet, useLocation, useParams} from 'react-router-dom';
import {IntegrationRoles} from "../../contexts/constants.js";
import {useUser} from "../../contexts/UserContext.jsx";
import Unauthorized from "../Unauthorized.jsx";


export function Concierge({children}) {
    return <ShowIfAuthorized roles={[IntegrationRoles.CONCIERGE]}>{children}</ShowIfAuthorized>
}

export function Staff({children}) {
    return <ShowIfAuthorized roles={[IntegrationRoles.STAFF]}>{children}</ShowIfAuthorized>
}

export function RoadmapMaintainer({children}) {
    return <ShowIfAuthorized roles={[IntegrationRoles.ROADMAP_MAINTAINER]}>{children}</ShowIfAuthorized>
}

export function BadgeMaintainer({children}) {
    return <ShowIfAuthorized roles={[IntegrationRoles.BADGE_MAINTAINER]}>{children}</ShowIfAuthorized>
}

/**
 * @param {import('react').ReactNode} children
 * @param {IntegrationRoles []} roles
 * @param {string []} resourceIds
 * @returns {import('react').ReactNode}
 * @constructor
 */
export function ShowIfAuthorized({children, roles, resourceIds}) {
    const {hasPermission} = useUser();

    if (hasPermission({roles, resourceIds})) {
        return children;
    }
}

/**
 * @param {import('react').ReactNode} children
 * @param {IntegrationRoles []} roles
 * @param {string []} resourceIds
 * @returns {import('react').ReactNode}
 * @constructor
 */
export function HideIfAuthorized({children, roles, resourceIds}) {
    const {hasPermission} = useUser();

    if (!hasPermission({roles, resourceIds})) {
        return children;
    }
}


/**
 * @param {import('react').ReactNode} children
 * @param {IntegrationRoles []} roles
 * @returns {import('react').ReactNode}
 * @constructor
 */
export function ProtectedRouteElement({roles, children}) {
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);

    const {isAuthenticated, hasPermission} = useUser();

    const {resourceId} = useParams();
    let resourceIds = queryParams.getAll('resourceId');
    if (resourceId) resourceIds.push(resourceId);

    if (!isAuthenticated() && window.SETTINGS.DISABLE_DASHBOARD_AUTHENTICATION === false) {
        window.location.replace("/login?next=" + window.location.pathname);
    } else if (!hasPermission({roles, resourceIds})) {
        return <Unauthorized roles={roles} resourceIds={resourceIds} />;
    }else {
        return children;
    }
}


export function PermissionSwitch() {
    // const navigate = useNavigate();
    // const location = useLocation();
    // const queryParams = new URLSearchParams(location.search);
    // const concierge = queryParams.get('concierge');
    //
    // const onSwitchClick = (evt) => {
    //     navigate(location.pathname + (concierge ? "" : "?concierge=true"), {replace: true})
    // }
    //
    // return <nav className="navbar fixed-bottom navbar-light bg-light border-top border-3 border-primary p-2 d-flex">
    //     <div className="flex-wrap"></div>
    //     <div className="ps-5 pe-5">
    //         <Form.Check type="switch" checked={!!concierge} id="concierge-switch"
    //                    label="Concierge Mode" onChange={onSwitchClick}/>
    //     </div>
    // </nav>
}
