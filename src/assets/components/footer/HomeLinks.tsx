import { SwipeToShuffle, type ShuffleLink } from "@/components/ui/SwipeToShuffle";
import { ApparelIcon } from "@/components/utekos-icons/ApparelIcon";
import { BagIcon } from "@/components/utekos-icons/BagIcon";
import { BoxIcon } from "@/components/utekos-icons/BoxIcon";
import { CompassIcon } from "@/components/utekos-icons/CompassIcon";
import { GiftIcon } from "@/components/utekos-icons/GiftIcon";
import { GlobeIcon } from "@/components/utekos-icons/GlobeIcon";
import { LocationIcon } from "@/components/utekos-icons/LocationIcon";
import { PaymentIcon } from "@/components/utekos-icons/PaymentIcon";
import { RulerIcon } from "@/components/utekos-icons/RulerIcon";

const comparison = (
  <svg width="23" height="20" viewBox="0 0 23 20" fill="currentColor">
    <rect x="1.5" y="9" width="4" height="6.5" rx="1" />
    <rect x="6.8" y="6.2" width="4" height="9.3" rx="1" />
    <rect x="12.1" y="3.4" width="4" height="12.1" rx="1" />
    <rect x="17.4" y=".6" width="4" height="14.9" rx="1" />
    <rect x=".5" y="17" width="22" height="1.8" rx=".9" />
  </svg>
);

const links: readonly ShuffleLink[] = [
  {
    href: "/handlehjelp/sammenlign-modeller",
    label: "Sammenlign modeller",
    icon: comparison,
    iconColor: "primary",
  },
  { href: "/uteguiden", label: "Uteguiden", icon: <GlobeIcon size={22} />, iconColor: "green-600" },
  {
    href: "/handlehjelp/storrelsesguide",
    label: "Størrelsesguide",
    icon: <RulerIcon />,
    iconColor: "light-teal",
  },
  {
    href: "/produkter/varmeplagg",
    label: "Varmeplagg",
    icon: <ApparelIcon />,
    iconColor: "primary",
  },
  { href: "/produkter", label: "Alle produkter", icon: <BagIcon />, iconColor: "green-600" },
  {
    href: "/produkter/gavekort",
    label: "Gavekort",
    icon: <PaymentIcon />,
    iconColor: "light-teal",
  },
  {
    href: "/produkter/camping-og-bobil",
    label: "Camping og bobil",
    icon: <CompassIcon />,
    iconColor: "green-600",
  },
  { href: "/produkter/tilbehor", label: "Tilbehør", icon: <BoxIcon />, iconColor: "primary" },
  { href: "/gaveguide", label: "Gaveguide", icon: <GiftIcon />, iconColor: "light-teal" },
  {
    href: "/forhandlere",
    label: "Finn forhandler",
    icon: <LocationIcon />,
    iconColor: "green-600",
  },
];

export default function HomeLinks() {
  return <SwipeToShuffle initialLinks={links} />;
}
