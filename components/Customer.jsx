/* eslint-disable arrow-body-style */
import Image from "next/image";
import React from "react";
import { Col, Row } from "react-bootstrap";
import styled from "styled-components";
import StarRating from "./StarRating";
import Rating from "react-rating";
import { Rate } from "antd";

const Customer = ({ data }) => {
  return (
    <Row className=" h-100">
      <Col
        xs={3}
        // className="d-flex justify-content-center align-items-center border"
      >
        <StyledImage src={data?.user_image} width={145} height={145} alt="" />
      </Col>
      <Col xs={9}>
        <NameH4>{data?.name}</NameH4>
        <Rate
          style={{
            fontSize: 14,
          }}
          disabled
          value={data?.average_rating}
        />
        <DetailP>{data?.customer_message}</DetailP>
      </Col>
    </Row>
  );
};

export default Customer;

const CustomerFlex = styled.div`
  /* display: flex;
  /* align-items: center; */
  /* margin-bottom: 10px; */
`;

const StyledImage = styled(Image)`
  border: 1px solid black;
  border-radius: 50rem;
  margin-right: 10px;
`;
const NameH4 = styled.h4`
  font-size: 18px;
  padding: 0;
  margin: 0;
`;
const Details = styled.div`
  margin-left: 10px;
`;

const DetailP = styled.p`
  background-color: #deeaf1;
  border-radius: 5px;
  /* font-weight: 500; */
  font-size: 12px;
  color: #2d2d14;
  /* line-height: 17px; */
  padding: 10px;
  margin-top: 10px;
`;

const RatinWrapper = styled(Rating)``;
