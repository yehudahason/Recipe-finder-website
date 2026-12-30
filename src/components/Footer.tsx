import { assetUrl } from "../utils/assets";
import "./footer.css";

const socials = [
  { name: "Instagram", icon: "instagram" },
  { name: "TikTok", icon: "tiktok" },
  { name: "Bluesky", icon: "bluesky" },
];

export default function Footer() {
  return (
    <footer className="footer flex flex-col items-center justify-center max-w-360 mx-auto mt-8">
      <div className="flex w-full sm:flex-row flex-col gap-6 items-center justify-between max-w-300 lg:px-0 px-8">
        <span className="flex items-center justify-center text-preset-9 text-green-950">
          Made with &nbsp; ❤️ and &nbsp; 🥑
        </span>
        {/* No profile URLs are configured; avoid links that lead nowhere. */}
        <ul
          className="flex items-center justify-center gap-4"
          role="list"
          aria-label="Social platforms"
        >
          {socials.map(({ name, icon }) => (
            <li key={icon}>
              <img
                src={assetUrl(`assets/images/icon-${icon}.svg`)}
                alt={`${name} (profile unavailable)`}
              />
            </li>
          ))}
        </ul>
      </div>
      <div className="attribution">
        <span className="separator" aria-hidden="true">
          •
        </span>
        Coded by
        <a
          href="https://www.frontendmentor.io/profile/yehudahason"
          target="_blank"
          rel="noopener noreferrer"
        >
          @Yehuda Hason <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </footer>
  );
}
