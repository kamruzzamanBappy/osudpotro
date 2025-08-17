/* eslint-disable react/jsx-boolean-value */
/* eslint-disable no-undef */
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { Container } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import styled from "styled-components";
import SwiperCore, { A11y, Autoplay, Navigation, Scrollbar } from "swiper";
import Cookies from "universal-cookie";
import allActions from "../actions";
import promoImage from "../assets/images/offer_image.webp";
import pocketTotal from "../assets/images/pro_modal.webp";
import Customers from "../components/Customers";
import MetaDecorator from "../components/MetaDecorator";
import SliderPlaceHolder from "../components/SliderPlaceHolder";
import When from "../components/When";
import { RootImgUrl, assetRootUrl } from "../constants/const";
import { LayoutProvider } from "../context/layoutContext";
import handleHomeData from "../logicals/handleHomeData";

const PromoModal = dynamic(() => import("../components/modals/PromoModal"));
const AllMedicinesFromPhone = dynamic(() =>
  import("../components/AllMedicinesFromPhone")
);
const UploadPrescription = dynamic(() =>
  import("../components/UploadPrescription")
);
const Slider = dynamic(() => import("../components/Slider"), {
  loading: () => <SliderPlaceHolder />,
  ssr: false,
});
const HomeCTA = dynamic(() => import("../components/HomeCTA"));

const HomeCategories = dynamic(() => import("../components/HomeCategories"));
const HomeStatus = dynamic(() => import("../components/HomeStatus"));

const { homeActions } = allActions;

SwiperCore.use([Navigation, Scrollbar, A11y]);
SwiperCore.use([Autoplay]);

// const set = (n, arr, ...ins) => [...arr.slice(0, n), ...ins, ...arr.slice(n)];

const cookies = new Cookies();

// const isItMobile = (agent) => agent.indexOf("Mobile") !== -1;

const AppWrapper = styled.div`
  @media (max-width: 768px) {
    /* background: url(${assetRootUrl}mbl-layout-bg-only.webp); */
    background-size: contain;
    background-repeat: no-repeat;
  }
`;

const CustomersQuery = styled.div`
  @media (max-width: 768px) {
    display: none;
  }
`;

const Home = ({
  homeScreenData,
  homeStringData,
  homeSliders,
  homeMobileSliders,
}) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [isMobile, setIsMobile] = useState(false);
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [showAppModal, setShowAppModal] = useState(false);
  const currentUser = useSelector((state) => state.login.currentUser);
// console.log({homeStringData});
  const seoData = {
    title:
      "Online Pharmacy in Bangladesh | Buy Medicines Online, Fast Home Delivery | osudpotro",
    description: `osudpotro is the best online pharmacy of Bangladesh with over 7 lakh prescription, OTC medicines & Healthcare Products available at the best price. Order medicines online at osudpotro medicine store in cities like Dhaka, Chattogram, Khulna, Barisal, Rajshahi, Sylhet etc.`,
    keywords:
      "pharmacy, online pharmacy, pharmacy in bd, buy medicines online, online free doctor consultancy service, free home delivery, medicine apps, online pharmacy course,best pharmacy solution online, deliver medicine at night",
    og_url: "/",
    og_imageUrl: `${RootImgUrl}social/online-pharmacy-dhaka-bangladesh-x.jpg`,
  };

  useEffect(() => {
    if (router.query.merchant_token) {
      const aDate = new Date();
      aDate.setDate(aDate.getDate() + 1);
      cookies.set("merchant_token", router.query.merchant_token, {
        path: "/",
        expires: aDate,
      });
    }
  });

  useEffect(() => {
    const appModalShowed = cookies.get("promoShowed");
    window.scrollTo(0, 0);
    if (!appModalShowed && window.innerWidth < 520) {
      setTimeout(() => {
        setShowPromoModal(false);
        setShowAppModal(true);
      }, 15000);
    }
    setIsMobile(window.matchMedia("(any-pointer:coarse)").matches);

    const homeApiData = {
      homeActions,
      dispatch,
    };

    handleHomeData.fetchAllMedicineFromServer(homeApiData);
    handleHomeData.fetchSliderImages(homeApiData);
  }, [dispatch]);

  useEffect(() => {
    const isLoggedIn = cookies.get("user_type");
    if (!!isLoggedIn && isLoggedIn !== "user") {
      const offerModalShowed = cookies.get("offerShowed");
      if (!offerModalShowed) {
        setTimeout(() => {
          setShowPromoModal(true);
        }, 10000);
      }
    }
  }, []);

  const prescriptionData = homeStringData.find(
    (data) => data.key === "prescription_upload"
  ).values;

  const hideAppModal = () => {
    const aDate = new Date();
    aDate.setDate(aDate.getDate() + 1.5);
    cookies.set("promoShowed", "true", {
      path: "/",
      expires: aDate,
    });
    setShowAppModal(false);
  };

  const hidePromoModal = () => {
    const anHour = new Date();
    anHour.setHours(anHour.getHours() + 3);
    cookies.set("offerShowed", "true", {
      path: "/",
      expires: anHour,
    });
    setShowPromoModal(false);
  };

  return (
    <AppWrapper>
      <MetaDecorator seo={seoData} />
      <LayoutProvider layout="Main" orderFromPhone="true" footerContent="true">
        <When condition={isMobile}>
          <PromoModal
            showModal={showAppModal}
            hideModal={hideAppModal}
            imgSrc={pocketTotal}
            showLinks={true}
            sizes={{ w: 800, h: 300 }}
          />
        </When>
        <Slider
          homeSliders={homeSliders}
          homeMobileSliders={homeMobileSliders}
          isMobile={isMobile}
        />
        <Container>
          <h1 className="text-center home-cta">
            osudpotro: The Leading Online Pharmacy and Healthcare Platform of
            Bangladesh.
          </h1>
        </Container>
        <HomeCTA />
        <When condition={isMobile}>
          <UploadPrescription
            data={{
              ...prescriptionData,
              offerText: "Save Upto 15% off",
              btnText: " Upload Now",
              parmalink: "/my-prescription",
            }}
          />
        </When>
        <HomeCategories
          preData={homeScreenData.slice(0, 7)}
          data={homeScreenData.slice(7)}
          isMobile={isMobile}
        />
        <AllMedicinesFromPhone />
        <HomeStatus />
        <CustomersQuery>
          <Customers />
        </CustomersQuery>
        <PromoModal
          showModal={showPromoModal}
          hideModal={hidePromoModal}
          imgSrc={promoImage}
          sizes={{ w: 700, h: 400 }}
          alt="Largest online model pharmacy"
          loginLink={true}
        />
      </LayoutProvider>
    </AppWrapper>
  );
};

export const getStaticProps = async ({ store, query, req, res }) => {
  const homeApiData = {
    homeActions,
  };
  const homeScreenData = await handleHomeData.fetchHomeData(homeApiData);
  const homeStringData = await handleHomeData.fetchHomeString(homeApiData);
  const sliderData = await handleHomeData.fetchSliderImages(homeApiData);
  const homeSliders = await sliderData.filter((slider) => !slider.is_mobile);
  const homeMobileSliders = await sliderData.filter(
    (slider) => slider.is_mobile
  );

  return {
    props: {
      homeScreenData,
      homeStringData,
      homeSliders,
      homeMobileSliders,
    },
  };
};

export const config = {
  // amp: true,
  unstable_runtimeJs: false,
};

export default Home;
