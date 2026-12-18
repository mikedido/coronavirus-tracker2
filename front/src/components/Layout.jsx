import { Link } from "react-router-dom";
import styled from "styled-components";
import { API_URL } from "../config";
import { useFetch } from "../hooks/useFetch";
import { formatDate } from "../utils/format";
import SearchBar from "./SearchBar";

const Shell = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
`;

const Header = styled.header`
  position: sticky;
  top: 0;
  z-index: 10;
  background: color-mix(in srgb, var(--bg) 82%, transparent);
  backdrop-filter: saturate(180%) blur(12px);
  border-bottom: 1px solid var(--border);
`;

const Bar = styled.div`
  max-width: 1280px;
  margin: 0 auto;
  padding: 12px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
`;

const Brand = styled(Link)`
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  font-weight: 650;
  letter-spacing: -0.02em;
  white-space: nowrap;
`;

const Logo = styled.span`
  width: 30px;
  height: 30px;
  border-radius: 9px;
  display: grid;
  place-items: center;
  background: #2370cd;
  color: #fff;
`;

const Main = styled.main`
  flex: 1;
  width: 100%;
  max-width: 1280px;
  margin: 0 auto;
  padding: 28px 24px 40px;
`;

const Footer = styled.footer`
  border-top: 1px solid var(--border);
  color: var(--text-2);
  font-size: 13px;

  div {
    max-width: 1280px;
    margin: 0 auto;
    padding: 18px 24px;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 8px;
  }
`;

const Layout = ({ children }) => {
  const { data: world } = useFetch(`${API_URL}/global/daily`);
  return (
  <Shell>
    <Header>
      <Bar>
        <Brand to="/">
          <Logo aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M3 12h4l3-8 4 16 3-8h4" />
            </svg>
          </Logo>
          COVID-19 Tracker
        </Brand>
        <SearchBar />
      </Bar>
    </Header>
    <Main>{children}</Main>
    <Footer>
      <div>
        <span>
          Data: <a href="https://data.who.int/dashboards/covid19/data">World Health Organization</a>
          {world && <> · reported up to {formatDate(world.date_reported)}</>}
        </span>
        <span>
          © {new Date().getFullYear()}{" "}
          <a href="https://www.linkedin.com/in/mahdi-gueffaz-43814838/">Mahdi Gueffaz</a>
        </span>
      </div>
    </Footer>
  </Shell>
  );
};

export default Layout;
