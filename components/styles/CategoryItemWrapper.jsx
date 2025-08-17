import { Col } from "react-bootstrap";
import styled from "styled-components";

const CategoryItemWrapper = styled(Col)`
  display: grid;
  grid-template-columns: 11.85% 11.85% 11.85% 11.85% 11.85% 11.85% 11.85% 11.85%;
  grid-gap: 10px;

  &.infinite {
    display: inherit;
    .infinite-scroll-component {
      display: grid;
      grid-template-columns: 11.85% 11.85% 11.85% 11.85% 11.85% 11.85% 11.85% 11.85%;
      grid-gap: 10px;
      padding-bottom: 10px;
      .category_list {
        height: 190px;
        margin-top: 5px;
      }
    }
  }

  @media (max-width: 1240px) {
    grid-template-columns: 13.55% 13.55% 13.55% 13.55% 13.55% 13.55% 13.55%;
    &.infinite {
      .infinite-scroll-component {
        grid-template-columns: 13.55% 13.55% 13.55% 13.55% 13.55% 13.55% 13.55%;
      }
    }
  }
  @media (max-width: 1240px) {
    grid-template-columns: 15.85% 15.85% 15.85% 15.85% 15.85% 15.85%;
    &.infinite {
      .infinite-scroll-component {
        grid-template-columns: 15.85% 15.85% 15.85% 15.85% 15.85% 15.85%;
      }
    }
  }
  @media (max-width: 932px) {
    grid-template-columns: 19.1% 19.1% 19.1% 19.1% 19.1%;
    &.infinite {
      .infinite-scroll-component {
        grid-template-columns: 19.1% 19.1% 19.1% 19.1% 19.1%;
      }
    }
  }
  @media (max-width: 767px) {
    grid-template-columns: 24% 24% 24% 24%;
    grid-gap: 9px;
    padding-left: 15px;
    padding-right: 12px;
    &.infinite {
      .infinite-scroll-component {
        grid-template-columns: 24% 24% 24% 24%;
        grid-gap: 4px;
        .placeholder {
          height: 100px !important;
          &.category_list {
            background-color: transparent;
            border: 1px solid #ccc;
            box-shadow: none;
          }
        }
      }
    }
  }
  @media (max-width: 512px) {
    grid-template-columns: 24% 24% 24% 24%;
    grid-gap: 6px !important;
    padding-left: 15px!important;
    padding-right: 6px!important;
    &.infinite {
      .infinite-scroll-component {
        grid-template-columns: 24% 24% 24% 24%;
        grid-gap: 4px;
        .placeholder {
          height: 100px !important;
          &.category_list {
            background-color: transparent;
            border: 1px solid #ccc;
            box-shadow: none;
          }
        }
      }
    }
  }
  @media (max-width: 474px) {
    grid-template-columns: 24% 24% 24% 24%;
    grid-gap: 5px !important;
    padding-left: 15px!important;
    padding-right: 6px!important;
    &.infinite {
      .infinite-scroll-component {
        grid-template-columns: 24% 24% 24% 24%;
        grid-gap: 4px;
        .placeholder {
          height: 100px !important;
          &.category_list {
            background-color: transparent;
            border: 1px solid #ccc;
            box-shadow: none;
          }
        }
      }
    }
  }
`;

export default CategoryItemWrapper;
