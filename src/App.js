import './App.scss';
import { App as AntdApp, ConfigProvider } from 'antd';
import ruRU from 'antd/locale/ru_RU';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { Rover } from './Components/Rovers/Rover';
import { RoverProvider } from './Stores/roverStore/roverContext';

export default function App() {
  return (
    <ConfigProvider locale={ruRU}>
      <AntdApp>
        <HashRouter>
          <Routes>
            <Route path="/" element={<RoverProvider><Rover /></RoverProvider>} />
          </Routes>
        </HashRouter>
      </AntdApp>
    </ConfigProvider>
  );
}
