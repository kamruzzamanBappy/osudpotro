/* eslint-disable react/jsx-props-no-spreading */
/* eslint-disable jsx-a11y/anchor-is-valid */
import { Nav } from 'react-bootstrap';
// import Link from 'next/link';
import { Link } from '../routes';

const Blink = ({ to, as = '', children, ...rest }) => {
	const asPath = as !== '' ? as : to;
	return (
		<Link style={{}} route={to}>
			<Nav.Link as="a" href={`${asPath}`} {...rest}>
				{children}
			</Nav.Link>
		</Link>
	);
};

export default Blink;
