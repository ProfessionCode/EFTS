
import {getLocale, locales, setLocale} from "./paraglide/runtime.js";
import { m } from "./paraglide/messages.js";
import Layout from "./components/layout.tsx";
import Navbar from "./components/navbar.tsx";
import LanguageSelector from "./components/languageselector.tsx";


function App() {
  
  return (
    <>
      <Layout>
        <Navbar 
        home={m.calm_home()} 
        services={m.calm_services()} 
        products={m.calm_products()} 
        blog={m.calm_blog()} 
        about={m.calm_about()} 
        contacts={m.calm_contacts()} />
        <LanguageSelector getLocale={getLocale} locales={locales} setLocale={setLocale} />
      </Layout>
    </>
  );
}

export default App
