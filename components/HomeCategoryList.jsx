import { Col, Container, Row } from "react-bootstrap";
import Blink from "./Blink";
import CategoryItems from "./CategoryItems";
import CategoryItemWrapper from "./styles/CategoryItemWrapper";

const shopByCt = {
  color: "#005D6C",
};
const border = {
  width: "100%",
  border: "2px solid black",
  borderLeft: ".5px solid black",
  borderRight: ".5px solid black",
};
const HomeCategoryList = ({ Category }) => {
  return (
    <Container fluid className="p-0">
      {/* <div style={border}></div> */}
      <Container className="home py-3">
        <Row key={Category.cat_id} className={`d-flex category-section  mb-0`}>
          <Col md={12} className="see-all-container">
            <p className="category-title">
              <Blink style={shopByCt} to={"/category"}>
                {Category.cat_name}
                <h1></h1>
              </Blink>
            </p>
            <Blink
              to={"/category"}
              className="view-all d-inline-flex d-md-none"
            >
              View All
            </Blink>
          </Col>
          <CategoryItemWrapper
            md={12}
            data-section={Category.cat_alias.toLowerCase()}
          >
            <CategoryItems catItems={Category.category_data} />
          </CategoryItemWrapper>
        </Row>
      </Container>
    </Container>
  );
};

export default HomeCategoryList;
