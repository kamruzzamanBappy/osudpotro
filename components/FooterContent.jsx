import styled from "styled-components";
import When from "./When";
// const borderColor = `#aaa`;
// const Table = styled(Row)`
//   margin-top: 15px;
//   margin-bottom: 20px;
//   border: 1px solid ${borderColor};
//   border-bottom: 0;
//   margin-left: 0;
//   margin-right: 0;
//   .cell {
//     padding: 5px;
//     border-bottom: 1px solid ${borderColor};
//     &.head {
//       font-weight: 500;
//     }
//   }
//   .column {
//     padding: 0;
//     &:not(:last-child) {
//       border-right: 1px solid ${borderColor};
//     }
//   }
// `;

const TableContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const Table = styled.table`
  border: 1px solid #787878;
  text-align: left;
  border-collapse: collapse;
  width: 600px;
  @media only screen and (max-width: 610px) {
    width: 95%;
  }
`;

const Td = styled.td`
  border: 1px solid #787878;
  text-align: left;
  padding: 5px;
`;

const Th = styled.th`
  border: 1px solid #787878;
  text-align: left;
  padding: 5px;
`;

const FooterContent = ({ page = false }) => {
  return (
    <section className="section-home-content">
      <div className="container">
        <When condition={!page}>
          <p>
            <b>Best selling Medicines: </b>
            <a href="/ceevit">Ceevit Tablet </a>|{" "}
            <a href="/napa-extra">Napa Extra Tablet </a>|{" "}
            <a href="/seclo-20mg">Seclo 20 Capsule </a>|{" "}
            <a href="/mask">Disposable Face Mask </a>|{" "}
            <a href="/sergel-20mg">Sergel 20 Capsule </a>|{" "}
            <a href="/napa">Napa Tablet </a>|{" "}
            <a href="/losectil-20mg">Losectil 20 Capsule </a>|{" "}
            <a href="/tufnil-tablet">Tufnil Tablet </a>|{" "}
            <a href="/alatrol">Alatrol Tablet </a>|{" "}
            <a href="/monas-10">Monas 10 Tablet </a>|{" "}
            <a href="/napa-60-ml-syrup">Napa 60 ml Syrup </a>|{" "}
            <a href="/norix-1-tablet">Norix 1 Tablet </a>|{" "}
            <a href="/ace-500mg">Ace 500 Tablet</a>|{" "}
            <a href="/pantonix-20mg">Pantonix 20 Tablet </a>|{" "}
            <a href="/omidon-10mg">Omidon 10 Tablet </a>|{" "}
            <a href="/sergel-40-capsule">Sergel 40 Capsule </a>|{" "}
            <a href="/flagyl-400-tablet">Flagyl 400 Tablet </a>|{" "}
            <a href="/ace-plus-tablet">Ace Plus Tablet </a>|{" "}
            <a href="/maxpro-20mg">Maxpro 20 Capsule </a>|{" "}
            <a href="/finix-20-tablet">Entacyd Plus Tablet </a>|{" "}
            <a href="/ppi-20">PPI 20 Capsule </a>
          </p>

          <p>
            <b>Best selling Products: </b>
            <a href="/panther-dotted-condom">Panther Dotted Condom </a>|{" "}
            <a href="/orsaline-n-oral-powder">ORSaline-N Oral Powder </a>|{" "}
            <a href="/nescafe-3-in-1-15-gm-coffee">Nescafe Coffee </a>|{" "}
            <a href="/nescafe-creamy-latte-18g">Nescafe Creamy Latte </a>|{" "}
            <a href="/norix-1-tablet">Norix 1 Tablet </a>|{" "}
            <a href="/freedom-pregnancy-test-cassette-device">
              Freedom Pregnancy test Cassette Device{" "}
            </a>
            |{" "}
            <a href="/freedom-heavy-flow-wings-16pads-sanitary-napkin">
              Freedom Heavy Flow Wings 16pads Sanitary Napkin{" "}
            </a>
            | <a href="/face-mask-3-layer">Face Mask 3 layer </a>|{" "}
            <a href="/smc-plus-lemon">SMC Plus (Lemon) Soft Drinks </a>|{" "}
            <a href="/hexisol-handrub-250-ml-hand-rub">
              Hexisol Handrub Hand Rub{" "}
            </a>
            | <a href="/femicon-tablet">Femicon Tablet </a>|{" "}
            <a href="/new-whisper-maxi-nights-15-pads-sanitary-napkin">
              New Whisper Maxi Nights (15 Pads) Sanitary Napkin{" "}
            </a>
            | <a href="/eno-lemon">ENO Lemon </a>|{" "}
            <a href="/Joya (Belt System) 8 pads Sanitary Napkin">
              joya-belt-system-8-pads-sanitary-napkin{" "}
            </a>
            | <a href="/green-strip-strips">Green Strip Strips </a>|{" "}
            <a href="/u-me-long-love-condom">U & Me Long Love Condom </a>|{" "}
            <a href="/newstrip-sterilized-bandage">
              Newstrip Sterilized Bandage{" "}
            </a>
            | <a href="/mask">Disposable Face Mask (Non Melbon Mask) Mask </a>|{" "}
            <a href="/newstrip-sterilized-bandage">
              Newstrip Sterilized Bandage{" "}
            </a>
          </p>
        </When>

        <h2>
          Live Well with osudpotro: Your Quickest Online Pharmacy and Healthcare
          Platform
        </h2>

        <h3>We understand your needs.</h3>

        <p>
          <strong>osudpotro </strong> is one of the{" "}
          <strong>leading online pharmacy</strong> in Bangladesh. Our Online
          Medicine Store is available{" "}
        </p>

        <h3>Providing Quality Service is Our Priority.</h3>

        <p>
          At osudpotro we have the largest inventory in Bangladesh with over 7
          lakh medicines available at the best prices. We are your one-stop
          destination for other healthcare products as well, such as over the
          counter pharmaceuticals, healthcare devices and sexual wellbeing
          products.{" "}
        </p>

        <h3>The Services We Offer</h3>

        <p>
          We want to provide a 360-degree solution for your wellbeing. Our
          delivery is spread all over Bangladesh. Our online doctors are well
          trained and at your service. Our experienced Pharmacists are{" "}
          <strong>A Grade certified</strong> who cater to your problems at all
          times of the day.
        </p>

        <h4>Online Pharmacy</h4>

        <p>
          Our online model pharmacy can be accessed easily through our website
          and apps available on <strong>Google Play Store</strong> and{" "}
          <strong>Apple App Store </strong>
          where customers can upload their prescription. Our medicine
          inventories are directly supplied form the largest pharmaceutical
          companies and thus we ensure <strong>longest expiry dates</strong> for
          our all medicines and products and also{" "}
          <strong>authentic medicines.</strong>
          The model pharmacies are supervised by{" "}
          <strong>A Category Pharmacists</strong> who ensures the best service
          for our customers.{" "}
        </p>

        <h4>Delivery Services</h4>
        <p>
          Our delivery services are tailored upon your need we provide our{" "}
          <strong>regular delivery within 4 hours</strong> of order being
          accepted. For people who needs the orders delivered quickly we have an{" "}
          <strong>
            Urgent Delivery providing all orders to be served within 45 minutes.
          </strong>
        </p>
        {/* In case of Emergency and late night we have the <strong>Express Delivery delivered from 11pm at night to 9am to the morning.</strong> */}

        {/* <h4 className="text-center">Medicine Delivery Method and Delivery Charge:</h4> */}

        <TableContainer>
          <Table>
            <tr>
              <Th>Delivery Type</Th>
              <Th>Estimated Delivery Type</Th>
              <Th>Price</Th>
            </tr>
            <tr>
              <Td style={{ display: "flex", alignItems: "center" }}>
                <img
                  src={"https://cdn.osudpotro.com/icons/Icons-03.svg"}
                  width={25}
                  height={25}
                  alt=""
                />
                <div>Urgent Delivery</div>
              </Td>
              <Td>2 hours - 4 hours</Td>
              <Td>BDT 130/=</Td>
            </tr>
            <tr>
              <Td style={{ display: "flex", alignItems: "center" }}>
                <img
                  src={"https://cdn.osudpotro.com/icons/Icons-01.svg"}
                  width={25}
                  height={25}
                  alt=""
                />
                <div>Next Day Delivery</div>
              </Td>
              <Td>24 hours - 36 hours</Td>
              <Td>BDT 60/=</Td>
            </tr>
            <tr>
              <Td style={{ display: "flex", alignItems: "center" }}>
                <img
                  src={"https://cdn.osudpotro.com/icons/Icons-02.svg"}
                  width={25}
                  height={25}
                  alt=""
                />
                <div>Courier Delivery (outside Dhaka city)</div>
              </Td>
              <Td>2 to 5 working days</Td>
              <Td>BDT 110/=</Td>
            </tr>
            
            
            
          </Table>
        </TableContainer>
        {/* <Table>
          <Col md="2" className="column">
            <div className="cell head">Delivery Type</div>
            <div className="cell">a. Quick Delivery</div>
            <div className="cell">b. Next Day Delivery</div>
            <div className="cell">c. Urgent Delivery</div>
            <div className="cell">d. Schedule Delivery</div>
          </Col>
          <Col md="2" className="column">
            <div className="cell head">Applied Hours</div>
            <div className="cell">6:00 am - 11:00 pm</div>
            <div className="cell">6:00 am - 11:00 pm(Next Day)</div>
            <div className="cell">10:00 am - 11:00 pm</div>
            <div className="cell">6:00 am - 11:00 pm</div>
          </Col>
        </Table> */}

        <h4>On Call Doctor</h4>

        <p>
          Our expert and experienced pool of doctors are always ready to serve
          any callers with their problems. Patients can communicate in our
          social media platforms and take an appointment or directly take the
          service from the app. Our Online Doctor Consultant communicated and
          prescribes all patients accordingly and provides the Best Telemedicine
          Services as well.{" "}
        </p>

        <h4>e-Diagnosis</h4>
        <p>
          osudpotro provides the <strong>Best Online Diagnosis.</strong>{" "}
          Patients can get all tests done from the comfort of their home.
          osudpotro brings the fastest response and quickest Test Sample
          Collection process possible. User can choose from a list of lab tests,
          get samples collected from home, get their results via email or app
          and also get free Online Doctor Consultancy. We provide the Best
          Digital Diagnosis all over Dhaka.{" "}
        </p>

        <h4>Dedicated Call Center</h4>
        <p>
          Our Call Center is operated by{" "}
          <strong>Experienced Teleconsultants</strong> and are always there to
          serve all customers at all times.
        </p>
      </div>
    </section>
  );
};

export default FooterContent;
