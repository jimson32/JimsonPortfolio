import { Link } from "react-router-dom";
import { PageIntro } from "../components/Page";
import { Icon } from "../icons";

export default function NotFound() {
  return (
    <PageIntro
      eyebrow="Error 404"
      title="Page not found"
      intro="Sorry — this page doesn't exist or has moved."
    >
      <Link className="btn btn--primary btn--large" to="/">
        <Icon name="House" size={22} weight="fill" /> Go to the home page
      </Link>
    </PageIntro>
  );
}
