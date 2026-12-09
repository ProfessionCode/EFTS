import EFTSRedirectButton from "./eftsredirectbutton";


const Navbar = ({ home, services, products, blog, about, contacts }: { 
  home: string;
  services: string;
  products: string;
  blog: string;
  about: string;
  contacts: string;
}) => {
  return (
<nav className="navbar navbar-expand-lg bg-body-tertiary">
  <div className="container-fluid">
    <a className="navbar-brand" href="#">
        <img src="/efts_main_logo_noir.svg" alt="efts Etablissement Fokam Tamko Stephane main logo 220x65px" width="220" height="65"></img>
    </a>
    <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
      <span className="navbar-toggler-icon"></span>
    </button>
    <div className="collapse navbar-collapse" id="navbarNav">
      <ul className="navbar-nav ms-auto">
        <li className="nav-item">
          <a className="nav-link active" aria-current="page" href="#">{home}</a>
        </li>
        <li className="nav-item mx-2">
          <a className="nav-link" href="#">{services}</a>
        </li>
        <li className="nav-item mx-2">
          <a className="nav-link" href="#">{products}</a>
        </li>
        <li className="nav-item mx-2">
          <a className="nav-link" href="#">{blog}</a>
        </li>
        <li className="nav-item mx-2">
          <a className="nav-link" href="#">{about}</a>
        </li>
        <li className="nav-item mx-2">
          <EFTSRedirectButton text={contacts} url="/contacts" onClick={() => {}} ariaLabel="Contacts" />
        </li>
      </ul>
    </div>
  </div>
</nav>

  );
};

export default Navbar;