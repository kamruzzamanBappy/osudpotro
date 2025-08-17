/* eslint-disable no-unused-expressions */
import { useState } from "react";
import styled from "styled-components";

const RatingWrap = styled.div`
  button {
    background-color: transparent;
    border: none;
    outline: none;
    cursor: pointer;
    &.first {
      padding-left: 0;
    }
  }
  .on {
    color: #005e6a;
  }
  .off {
    color: #ccc;
  }
`;

const StarRating = ({
  count = 0,
  active = false,
  feedbackModal = null,
  setParentRating = null,
  order = null,
  setOrderItem = null,
  title = "",
}) => {
  const [rating, setRating] = useState(count);
  const [hover, setHover] = useState(0);

  const handleMouseEnter = (index) => {
    active && setHover(index);
  };

  const handleMouseLeave = (rating) => {
    active && setHover(rating);
  };

  const handleMouseClick = (index) => {
    if (active) {
      setRating(index);
      !!setParentRating && setParentRating(index);
    } else {
      feedbackModal(true);
      !!order && setOrderItem(order);
    }
  };

  return (
    <RatingWrap title={title}>
      {[...Array(5)].map((star, index) => {
        index += 1;
        return (
          <button
            type="button"
            key={index}
            className={`${index <= (hover || rating) ? "on" : "off"} ${
              index === 1 ? "first" : ""
            }`}
            onClick={() => handleMouseClick(index)}
            onMouseEnter={() => handleMouseEnter(index)}
            onMouseLeave={() => handleMouseLeave(rating)}
          >
            <span className="fa">&#xf005;</span>
          </button>
        );
      })}
    </RatingWrap>
  );
};

export default StarRating;
