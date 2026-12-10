import {BrowserRouter, useRoutes} from 'react-router-dom';
import {BadgeProvider} from "./contexts/BadgeContext";
import {ResourcesProvider} from "./contexts/ResourcesContext";
import {OrganizationsProvider} from "./contexts/OrganizationsContext";
import {TaskProvider} from "./contexts/TaskContext";
import {I18nextProvider} from 'react-i18next';
import i18n from './i18n';
import LoadingBlock from "./components/util/LoadingBlock.jsx";
import {RoadmapProvider} from "./contexts/RoadmapContext.jsx";
import {AlwaysScrollToTop} from "./components/util/scroll.jsx";
import {ContactProvider} from "./contexts/ContactsContext.jsx";
import {UserProvider, useUser} from "./contexts/UserContext.jsx";
import ApplicationRoutesConfig from "./pages/application-routes-config.jsx";
import {DialogProvider} from "./contexts/DialogContext.jsx";
import GlobalErrorHandling from "./components/util/GlobalErrorHandling.jsx";
import {useEffectWithErrorHandling} from "./components/util/useEffectWithErrorHandling.js";
import {useState} from "react";


const ProviderWrapper = ({children}) => {
    return <BrowserRouter basename={window.SETTINGS.APP_BASENAME}>
        <UserProvider>
            <DialogProvider>
                <OrganizationsProvider>
                    <TaskProvider>
                        <BadgeProvider>
                            <RoadmapProvider>
                                <ContactProvider>
                                    <ResourcesProvider>
                                        <I18nextProvider i18n={i18n}>
                                            {children}
                                        </I18nextProvider>
                                    </ResourcesProvider>
                                </ContactProvider>
                            </RoadmapProvider>
                        </BadgeProvider>
                    </TaskProvider>
                </OrganizationsProvider>
            </DialogProvider>
        </UserProvider>
    </BrowserRouter>
}

function ApplicationRoutesWrapper() {
    return useRoutes(ApplicationRoutesConfig);
}

function ApplicationContainer() {
    const {fetchCurrentUserInfo} = useUser();
    const [ready, setReady] = useState(false);
    const {processing, error} = useEffectWithErrorHandling(async () => {
        await fetchCurrentUserInfo().finally(() => setReady(true));
    }, []);

    console.log("###### error ", error)

    return <LoadingBlock processing={processing} className="w-100 p-5 text-center">
        {ready && <div className="w-100">
            <div className="w-100">
                <AlwaysScrollToTop/>
                <ApplicationRoutesWrapper/>
            </div>
        </div>}
    </LoadingBlock>;
}

function App() {
    return <ProviderWrapper>
        <GlobalErrorHandling>
            <ApplicationContainer/>
        </GlobalErrorHandling>
    </ProviderWrapper>
}

export default App;
