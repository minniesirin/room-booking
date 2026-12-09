import { BrowserRouter, Routes, Route } from "react-router"
import Home from "./components/Home"
import Rooms from "./components/Rooms"
import Booking from "./components/Booking"
import Register from "./components/Register"
import Login from "./components/Login"
import Layout from "./components/Layout"
import Reservations from "./components/Reservations"

function App(){
  return(
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path='/' element={<Home />}></Route>
          <Route path='/rooms' element={<Rooms />}></Route>
          <Route path='/booking/:id' element={<Booking />}></Route>
          <Route path='/register' element={<Register />}></Route>
          <Route path='/login' element={<Login />}></Route>
          <Route path='/reservations' element={<Reservations />}></Route>
          </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App