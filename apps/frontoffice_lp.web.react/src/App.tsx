
import { getLocale, locales, setLocale } from "./paraglide/runtime.js";
import { m } from "./paraglide/messages.js";
import Layout from "./components/layout";
import Navbar from "./components/navbar";
import LanguageSelector from "./components/languageselector";
import PageNotice from "./components/pagenotice";
import HomePage from "./pages/homepage";
import ErrorBoundary from "./components/errorboundary";


function App() {
  return (
    <Layout>
      <a className="skip-link" href="#main-content">{m.skip_to_content()}</a>
      <PageNotice title={m.contact_notice_title()} message={m.contact_notice_body()} />
      <Navbar
        home={m.calm_home()}
        services={m.calm_services()}
        products={m.calm_products()}
        blog={m.calm_blog()}
        about={m.calm_about()}
        contacts={m.calm_contacts()}
        navigationLabel={m.navigation_label()}
        brandLabel={m.brand_home_label()}
        menuOpenLabel={m.menu_open_label()}
        menuCloseLabel={m.menu_close_label()}
      >
        <LanguageSelector
          getLocale={getLocale}
          locales={locales}
          setLocale={setLocale}
          label={m.language_selector_label()}
        />
      </Navbar>
      <ErrorBoundary>
        <HomePage />  
      </ErrorBoundary>
    </Layout>
  );
}

export default App;
