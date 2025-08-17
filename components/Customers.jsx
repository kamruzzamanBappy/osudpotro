/* eslint-disable react/no-array-index-key */
/* eslint-disable no-undef */
import React, { useEffect, useState } from "react";
import { Col, Row } from "react-bootstrap";
import styled from "styled-components";
import fireApi from "../api";
import Customer from "./Customer";

// const CustomerContainer = styled.div`
//   margin-bottom: 40px;
//   @media (min-width: 1080px) {
//     padding: 0px 100px;
//   }
//   @media (max-width: 1079px) {
//     padding: 0px 20px;
//   }
// `;

const CustomerTitle = styled.div`
  text-align: center;
  font-size: 24px;
  font-weight: 300;
  color: #4d4d4d;
`;

const MediaQuery = styled.div`
  margin-top: 40px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-column-gap: 90px;

  @media (min-width: 1080px) {
    grid-template-columns: repeat(3, 1fr);
  }

  @media (max-width: 1079px) {
    grid-template-columns: repeat(2, 1fr);
  }
`;

const Customers = () => {
  const [reviews, setReviews] = useState([]);
  useEffect(() => {
    // fetch("https://dev-api.osudpotro.com/api/v1/home/get_reviews")
    //   .then((res) => res.json())
    //   .then((data) => setReviews(data.data));
    return fireApi.callGetApi('home/get_reviews', {}).then(async (res) => {
      if (!res || !res.data) return;
      setReviews(res.data.data);

      // if (!res || !res.data) return;
			// 	const statisticData = res.data.data;
			// 	setStatistics(statisticData);
			// 	cacheData.put('StatisticData', statisticData, cacheApiTimeout);
			// 	return statisticData;
    });
  }, []);
  return (
    <div className="container">
      <CustomerTitle>
        <h2>Pleasures From Our Honorable Customers</h2>
      </CustomerTitle>
      <Row className="justify-content-center mt-5">
        {reviews.map((data, index) => (
          <Col xs={4} key={index}>
            <Customer data={data} />
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default Customers;
