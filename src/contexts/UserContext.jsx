import React, {createContext, useContext, useReducer} from 'react';
import DefaultReducer from "./reducers/DefaultReducer";
import {authorizedOperationsApiInstanceWithoutRedirect} from "./auth/DashboardAuthenticator.js";


/** @type {React.Context<ReturnType<typeof useUserValues> | null>} */
const UserContext = createContext(null);

export const useUser = () => useContext(UserContext);

function useUserValues() {
    const [roleMap, setRoleMap] = useReducer(DefaultReducer, {});
    const [authenticatedUser, setAuthenticatedUser] = useReducer(DefaultReducer, false);

    const fetchCurrentUserInfo = async () => {
        try {
            const response = await authorizedOperationsApiInstanceWithoutRedirect.get('/user_info/v1');

            // const response = {
            //     "data": {
            //         "results": {
            //             "id": 34,
            //             "username": "ddesilva",
            //             "email": "dinsdesi@iu.edu",
            //             "first_name": "Dinuka",
            //             "last_name": "De Silva",
            //             "is_active": true,
            //             "last_login": "2026-12-07T16:26:55.449528Z",
            //             "date_joined": "2024-05-30T17:28:15Z",
            //             "roles": [
            //                 {
            //                     "role": "all.staff",
            //                     "info_groupids": [
            //                         "access-ci.org",
            //                         "access-ci.org",
            //                         "access-ci.org"
            //                     ],
            //                     "info_resourceids": [],
            //                     "permissions": [
            //                         "all.staff_access-ci.org",
            //                         "all.staff_access-ci.org",
            //                         "all.staff_access-ci.org"
            //                     ]
            //                 },
            //                 {
            //                     "role": "badge.maintainer"
            //                 },
            //                 {
            //                     "role": "concierge"
            //                 },
            //                 {
            //                     "role": "staff"
            //                 },
            //                 {
            //                     "role": "roadmap.maintainer"
            //                 }
            //             ]
            //         },
            //         "status_code": 200
            //     }
            // };

            setAuthenticatedUser(response.data.results);

            const _rolesMap = {};

            for (let i = 0; i < response.data.results.roles.length; i++) {
                const roleObj = response.data.results.roles[i];
                const role = roleObj.role;
                const resourceIds = roleObj.info_resourceids;

                if (!_rolesMap[role]) _rolesMap[role] = {};

                if (resourceIds) {
                    for (let j = 0; j < resourceIds.length; j++) {
                        const resourceId = resourceIds[j];
                        _rolesMap[role][resourceId] = true;
                    }
                } else {
                    _rolesMap[role] = true;
                }
            }

            setRoleMap(_rolesMap);

            return response.data.results;
        } catch (error) {
            setAuthenticatedUser(false);

            console.log(error);

            throw error;
        }
    };

    /**
     * @returns {boolean}
     */
    const isAuthenticated = () => {
        return !!authenticatedUser;
    }

    /**
     * @param {string[]} roles
     * @param {string[]} resourceIds
     * @returns {boolean}
     */
    const hasPermission = ({roles = null, resourceIds = null} = {}) => {
        if (roles && roles.length > 0) {
            for (let i = 0; i < roles.length; i++) {
                const role = roles[i];
                const authorizedResourceIdsMap = roleMap[role];

                if (authorizedResourceIdsMap === true) {
                    return true;
                } else if (authorizedResourceIdsMap && (!resourceIds || resourceIds.length === 0)) {
                    return true;
                } else if (authorizedResourceIdsMap) {
                    for (let j = 0; j < resourceIds.length; j++) {
                        const resourceId = resourceIds[j];
                        if (authorizedResourceIdsMap[resourceId]) {
                            return true;
                        }
                    }
                }
            }
        } else {
            return true;
        }
    };


    /**
     * @param {string} resourceId
     * @returns {string []}
     */
    const getAuthorizedRoles = ({resourceId = null}) => {
        const authorizedRoles = [];
        for (let role in roleMap) {
            if (roleMap[role] === true || roleMap[role][resourceId] === true) {
                authorizedRoles.push(role);
            }
        }

        return authorizedRoles;
    };

    /**
     * @returns {Object}
     */
    const getCurrentUserInfo = () => {
        return authenticatedUser;
    };

    return {roleMap, fetchCurrentUserInfo, isAuthenticated, hasPermission, getAuthorizedRoles, getCurrentUserInfo};
}


export const UserProvider = ({children}) => {
    const values = useUserValues();

    return (
        <UserContext.Provider value={values}>
            {children}
        </UserContext.Provider>
    );
};
