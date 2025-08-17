/* eslint-disable react/destructuring-assignment */
/* eslint-disable consistent-return */
/* eslint-disable camelcase */
import { map } from 'lodash';
import cacheData from 'memory-cache';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Col, Container, Row } from 'react-bootstrap';
import { useCountUp } from 'react-countup';
import styled from 'styled-components';
import fireApi from '../api';
import { cacheApiTimeout } from '../config';
import { imageLoader } from '../helpers/utils';

const IconBox = (data) => {
	// console.log(data);

	const { number, title, suffix, icon_image } = data.data;
	// const fileUrl = `${assetRootUrl}${tag}-min.webp`;
	const { countUp, start } = useCountUp({
		start: 0,
		end: number,
		duration: 3,
		delay: 5,
		separator: '',
		suffix,
	});

	useEffect(() => {
		start();
	}, []);

	return (
		<div className="status-box">
			<div
				style={{
					position: 'relative',
					width: '40px',
					height: '40px',
				}}
				className=" w-100"
			>
				<Image
					className="mx-auto "
					objectFit="contain"
					loader={imageLoader}
					src={icon_image}
					alt={title}
					layout="fill"
				/>
			</div>
			<span className="counter">{countUp}</span>
			<span className="title">{title}</span>
		</div>
	);
};

const HomeStatus = () => {
	const [statistics, setStatistics] = useState([]);
	// console.log(statistics);

	useEffect(() => {
		if (statistics.length === 0) {
			const StatisticData = cacheData.get('StatisticData');
			if (StatisticData) {
				setStatistics(StatisticData);
				return StatisticData;
			}
			return fireApi.callGetApi('home/get_all_statistics', {}).then(async (res) => {
				if (!res || !res.data) return;
				const statisticData = res.data.data;
				setStatistics(statisticData);
				cacheData.put('StatisticData', statisticData, cacheApiTimeout);
				return statisticData;
			});
		}
	}, [statistics]);

	return (
		<div className="home-status ">
			<UpperBoxShadow />
			<Container className="px-0 px-md-3">
				<Row className="mx-0">
					{map(statistics, (statistic, index) => (
						<Col lg={2} md={2} xs={4} key={`stats_${index}`}>
							<IconBox data={statistic} />
						</Col>
					))}
				</Row>
			</Container>
			<BottomBoxShadow />
		</div>
	);
};

export default HomeStatus;
const UpperBoxShadow = styled.div`
	width: 55%;
	margin: auto;
	height: 1.5px;
	margin-bottom: 50px;
	background-image: linear-gradient(
		to right,
		rgba(255, 255, 255, 0),
		rgba(183, 183, 183, 0.75),
		rgba(255, 255, 255, 0)
	);
	@media (max-width: 767px) {
		margin-bottom: 30px !important;
	}
`;
const BottomBoxShadow = styled.div`
	width: 55%;
	margin: auto;
	height: 2px;
	margin-top: 50px;
	background-image: linear-gradient(
		to right,
		rgba(255, 255, 255, 0),
		rgba(183, 183, 183, 0.75),
		rgba(255, 255, 255, 0)
	);
	@media (max-width: 767px) {
		margin-top: 30px !important;
	}
`;
