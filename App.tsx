// Entry point: loads the font, the saved data, then shows the current screen.
import { AtkinsonHyperlegible_400Regular, AtkinsonHyperlegible_700Bold, useFonts } from '@expo-google-fonts/atkinson-hyperlegible';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ContractorAddress, ContractorStep } from './src/contractor/ContractorAddress';
import { ContractorHome } from './src/contractor/ContractorHome';
import { Upcoming } from './src/contractor/Upcoming';
import { NavProvider, useNav } from './src/nav';
import { AddressHome } from './src/screens/AddressHome';
import { AddressList } from './src/screens/AddressList';
import { Camera } from './src/screens/Camera';
import { Customers } from './src/screens/Customers';
import { DailyReport, ReportNotes, ReportQty } from './src/screens/DailyReport';
import { Exception } from './src/screens/Exception';
import { Home } from './src/screens/Home';
import { Photos } from './src/screens/Photos';
import { PointStep } from './src/screens/PointStep';
import { Submit } from './src/screens/Submit';
import { Switch, Sync } from './src/screens/Switch';
import { StoreProvider, useStore } from './src/store';
import { C } from './src/theme';

function Current() {
  const { route: r } = useNav();
  switch (r.name) {
    case 'home': return <Home />;
    case 'addresses': return <AddressList pick={r.pick} />;
    case 'address': return <AddressHome id={r.id} />;
    case 'point': return <PointStep id={r.id} spot={r.spot} />;
    case 'camera': return <Camera id={r.id} spot={r.spot} />;
    case 'photos': return <Photos id={r.id} />;
    case 'submit': return <Submit id={r.id} />;
    case 'exception': return <Exception id={r.id} />;
    case 'customers': return <Customers id={r.id} />;
    case 'report': return <DailyReport />;
    case 'reportQty': return <ReportQty />;
    case 'reportNotes': return <ReportNotes />;
    case 'switch': return <Switch />;
    case 'sync': return <Sync />;
    case 'cHome': return <ContractorHome />;
    case 'cAddress': return <ContractorAddress id={r.id} />;
    case 'cStep': return <ContractorStep id={r.id} step={r.step} />;
    case 'cUpcoming': return <Upcoming />;
  }
}

function Shell() {
  const { st } = useStore();
  return (
    <NavProvider start={{ name: st.role === 'contractor' ? 'cHome' : 'home' }}>
      <Current />
    </NavProvider>
  );
}

export default function App() {
  const [loaded] = useFonts({ AtkinsonHyperlegible_400Regular, AtkinsonHyperlegible_700Bold });
  if (!loaded) return <View style={{ flex: 1, backgroundColor: C.bg }} />;
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <StoreProvider>
        <Shell />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
