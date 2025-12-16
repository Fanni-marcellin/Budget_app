import React from 'react';
import ReactApexChart from 'react-apexcharts';

const Chart = ({ options, series, type = 'bar', height = 350 }) => {
  return (
    <div className="bg-white dark:bg-dark-700 rounded-lg shadow p-4">
      <ReactApexChart
        options={options}
        series={series}
        type={type}
        height={height}
      />
    </div>
  );
};

export default Chart;