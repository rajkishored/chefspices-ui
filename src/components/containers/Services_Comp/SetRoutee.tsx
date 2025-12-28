"use client";

import { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import axios from "axios";
import { getCities, getDistrict, getPlaces, getRoute, postCity, postDistrict, postPlace, postPlaces, postRoute, updateCity, updateDistrict, updatePlaces, updateRoute } from "@/src/pages/api/api";

interface District {
  id: number;
  name: String;
  createdDate?: string;
}

interface Cities {
  id: number;
  name: string;
  createdDate: string;
    district: {
      id: number;
      name: string;
      createdDate: string;
    };
}
interface Routes {
  id: number;
  name: string;
  createdDate: string;
    city: {
      id: number;
      name: string;
      createdDate: string;
    };
}
interface Places {
  id: number;
  name: string;
  createdDate: string;
    places: {
      id: number;
      name: string;
       order: number,
       description:string,
      createdDate: string;
    };
}

const Modal = ({
  modalOpen,
  isEditing,
  modalType,
  newName,
  setNewName,
   placeOrder,
  setPlaceOrder,
  onClose,
  onSave,
}: any) => {
  if (!modalOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-md flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-96">
        <h3 className="text-lg font-semibold mb-4">
          {isEditing ? "Edit" : "Add"} {modalType}
        </h3>

        <input
          className="w-full border p-2 rounded mb-4"
          placeholder={`Enter ${modalType} name`}
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />
        {modalType === "place" && (
  <input
    type="number"
    min={1}
    className="w-full border p-2 rounded mb-4"
    placeholder="Enter place order"
    value={placeOrder}
    onChange={(e) => setPlaceOrder(Number(e.target.value))}
  />
)}

        <div className="flex justify-end gap-2">
          <button className="px-4 py-2 border rounded" onClick={onClose}>
            Cancel
          </button>
          <button className="px-4 py-2 bg-blue-600 rounded text-white" onClick={onSave}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
};



export default function RouteSetupPage() {
  // ===================================
  // DATA STATES
  // ===================================
  const [districts, setDistricts] = useState<District[]>([]);
  const [cities, setCities] = useState<Cities[]>([]);
  const [routes, setRoutes] = useState<Routes[]>([]);
  const [places, setPlaces] = useState<Places[]>([]);

  // Selected IDs
  const [selectedDistrictId, setSelectedDistrictId] = useState<number | null>(
    null
  );
  const [selectedCityId, setSelectedCityId] = useState<number | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<number | null>(null);

  // Names
  const [selectedDistrict, setSelectedDistrict] = useState<string>("");
  const [selectedCity, setSelectedCity] = useState<string>("");
  const [selectedRoute, setSelectedRoute] = useState<string>("");

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] =
    useState<"district" | "city" | "route" | "place" | "">("");
  const [isEditing, setIsEditing] = useState(false);
  const [newName, setNewName] = useState("");
  const [editId, setEditId] = useState<number | null>(null);


  const [editSection, setEditSection] =
    useState<"district" | "city" | "route" | "place" | "">("");

    const [placeOrder, setPlaceOrder] = useState<number>(1);
  // ===================================
  // FETCH DATA
  // ===================================
  useEffect(() => {
    fetchDistricts();
  }, []);

  const fetchDistricts = async () => {
    const res = await getDistrict();
    setDistricts(res.data);
  };

  const fetchCities = async (districtId: number) => {
    const res = await getCities(districtId);
    setCities(res.data.cities);
  };

  const fetchRoutes = async (cityId: number) => {
    const res = await getRoute(cityId);
    setRoutes(res.data.routes);
  };

  const fetchPlaces = async (routeId: number) => {
    const res = await getPlaces(routeId);

    const sorted = res.data.places.sort((a: Places, b: Places) => a.order  - b.order);

    setPlaces(sorted);
  };

  // ===================================
  // SAVE HANDLERS
  // ===================================
  const handleSave = async () => {
    if (!newName.trim()) return;

    try {
      if (modalType === "district") {

        if(isEditing && editId){
        await updateDistrict({ name: newName , id: editId! });
        fetchDistricts();
        }
        else{
        await postDistrict({ name: newName });
        fetchDistricts();
        }

       
      }

      if (modalType === "city") { 
        if(isEditing && editId){
        await updateCity({ name: newName , id: editId! });
        fetchCities(selectedDistrictId!);
        }
        else{
       await postCity({
          name: newName,
          district_id: selectedDistrictId!,
        });   
          fetchCities(selectedDistrictId!);     
        }
      }

      if (modalType === "route") {
        
        if(isEditing && editId){
        await updateRoute({ name: newName , id: editId! });
        fetchRoutes(selectedCityId!);
        }
        else{
        await postRoute({
          name: newName,
          city_id: selectedCityId,
        });
        fetchRoutes(selectedCityId!);
        }
      }

      if (modalType === "place") {
        const payload = {
          name: newName,
      order: placeOrder,
          description: "Demo place description",
          route_id: selectedRouteId,
        };
         const payload2 = {
          name: newName,
      order: placeOrder,
          description: "Demo place description",
          id: editId!,
        };
        

       


        if(isEditing && editId){
        await updatePlaces(payload2)
         fetchPlaces(selectedRouteId!);
        }
        else{
        
        await postPlaces(payload);
        fetchPlaces(selectedRouteId!);

       
        }
      }

      setModalOpen(false);
      setNewName("");
      setIsEditing(false);
    } catch (e) {
      console.error(e);
    }
  };

  // ===================================
  // DELETE
  // ===================================
  const handleDelete = async (type: string, name: number) => {
    await axios.post(`/api/${type}/delete`, {
      name,
      district: selectedDistrict,
      city: selectedCity,
      route: selectedRoute,
    });

    if (type === "district") fetchDistricts();
    if (type === "city") fetchCities(selectedDistrictId!);
    if (type === "route") fetchRoutes(selectedCityId!);
    if (type === "place") fetchPlaces(selectedRouteId!);
  };

  // ===================================
  // MODAL OPEN
  // ===================================
  const openModal = (
    type: typeof modalType,
    edit = false,
    id: number | null = null,
    name = "",
    order?: number
  ) => {
    setModalType(type);
    setIsEditing(edit);
    alert(name)
    setEditId(id);
    setNewName(edit ? name : "");
      setPlaceOrder(order  ?? places.length + 1); // default order
    setModalOpen(true);
  };

  // ===================================
  // ManageCard
  // ===================================
  const ManageCard = ({
    title,
    items,
    type,
  }: {
    title: string;
    items: { id: number; name: string; order?: number }[];
    type: typeof modalType;
  }) => (
    <div className="bg-white p-4 rounded border shadow mb-4">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-semibold">{title}</h3>
        <button
          onClick={() => openModal(type)}
          className="px-3 py-1 bg-blue-600 text-white rounded text-sm"
        >
          + Add
        </button>
      </div>

      <ul className="divide-y">
        {items.map((item) => (
          <li key={item.id} className="py-2 flex justify-between items-center">
          <span> {item!.order && <span>{item!.order}: </span> }  <span>{item.name}</span></span> 
            <div className="flex gap-2">
              <button
                onClick={() => openModal(type, true, item.id,item.name,item.order!)}
                className="text-blue-600"
              >
                ✏️
              </button>
              <button
                onClick={() => handleDelete(type, item.id)}
                className="text-red-600"
              >
                🗑️
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );

  // ===================================
  // MAIN UI
  // ===================================
  return (
    <div className="w-full flex justify-center p-6 bg-gray-50">
      <main className="max-w-3xl w-full">
        <h1 className="text-3xl font-bold mb-6">🧭 Route Setup</h1>

        {/* ---------------- DISTRICTS ---------------- */}
        <div className="flex justify-between items-center mb-2">
          <h2 className="font-semibold text-lg">Districts</h2>
          <button
            className={`px-3 py-1 rounded text-white ${
              editSection === "district" ? "bg-red-600" : "bg-blue-600"
            }`}
            onClick={() =>
              setEditSection(editSection === "district" ? "" : "district")
            }
          >
            {editSection === "district" ? "Exit Edit" : "Edit"}
          </button>
        </div>

        {editSection === "district" && (
          <ManageCard
            title="Districts"
            items={districts}
            type="district"
          />
        )}

        <select
          className="w-full border rounded p-2 mb-6"
          value={selectedDistrictId ?? ""}
          onChange={(e) => {
            const id = Number(e.target.value);
            const d = districts.find((x) => x.id === id);

            setSelectedDistrictId(id);
            setSelectedDistrict(d?.name || "");

            setSelectedCity("");
            setSelectedCityId(null);
            setSelectedRoute("");
            setSelectedRouteId(null);

            if (id) fetchCities(id);
          }}
        >
          <option value="">Select District</option>
          {districts.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>

        {/* ---------------- CITIES ---------------- */}
        {selectedDistrictId && (
          <>
            <div className="flex justify-between items-center mb-2">
              <h2 className="font-semibold text-lg">Cities</h2>
              <button
                className={`px-3 py-1 rounded text-white ${
                  editSection === "city" ? "bg-red-600" : "bg-blue-600"
                }`}
                onClick={() =>
                  setEditSection(editSection === "city" ? "" : "city")
                }
              >
                {editSection === "city" ? "Exit Edit" : "Edit"}
              </button>
            </div>

            {editSection === "city" && (
              <ManageCard
                title="Cities"
                items={cities}
                type="city"
              />
            )}

            <select
              className="w-full border rounded p-2 mb-6"
              value={selectedCityId ?? ""}
              onChange={(e) => {
                const id = Number(e.target.value);
                const c = cities.find((x) => x.id === id);

                setSelectedCityId(id);
                setSelectedCity(c?.name || "");

                setSelectedRoute("");
                setSelectedRouteId(null);

                if (id) fetchRoutes(id);
              }}
            >
              <option value="">Select City</option>
              {cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </>
        )}

        {/* ---------------- ROUTES ---------------- */}
        {selectedCityId && (
          <>
            <div className="flex justify-between items-center mb-2">
              <h2 className="font-semibold text-lg">Routes</h2>
              <button
                className={`px-3 py-1 rounded text-white ${
                  editSection === "route" ? "bg-red-600" : "bg-blue-600"
                }`}
                onClick={() =>
                  setEditSection(editSection === "route" ? "" : "route")
                }
              >
                {editSection === "route" ? "Exit Edit" : "Edit"}
              </button>
            </div>

            {editSection === "route" && (
              <ManageCard
                title="Routes"
                items={routes}
                type="route"
              />
            )}

            <select
              className="w-full border rounded p-2 mb-6"
              value={selectedRouteId ?? ""}
              onChange={(e) => {
                const id = Number(e.target.value);
                const r = routes.find((x) => x.id === id);

                setSelectedRouteId(id);
                setSelectedRoute(r?.name || "");

                if (id) fetchPlaces(id);
              }}
            >
              <option value="">Select Route</option>
              {routes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </>
        )}

        {/* ---------------- PLACES ---------------- */}
        {selectedRouteId && (
          <>
            <div className="flex justify-between items-center mb-2">
              <h2 className="font-semibold text-lg">Places</h2>
              <button
                className={`px-3 py-1 rounded text-white ${
                  editSection === "place" ? "bg-red-600" : "bg-blue-600"
                }`}
                onClick={() =>
                  setEditSection(editSection === "place" ? "" : "place")
                }
              >
                {editSection === "place" ? "Exit Edit" : "Edit"}
              </button>
            </div>

            {editSection === "place" && (
              <ManageCard
                title="Places"
                items={places}
                type="place"
              />
            )}

            {!editSection && (
              <div className="bg-white rounded p-4 border shadow space-y-2">
                {places.map((place) => (
                  <div
                    key={place.id}
                    className="flex justify-between items-center"
                  >
                    <div className="px-3 py-1 bg-gray-200 rounded font-medium">
                      {place.order}. {place.name}
                    </div>

                    <button
                      className="text-red-600"
                      onClick={() => handleDelete("place", place.name)}
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ---------------- MODAL ---------------- */}
        <Modal
          modalOpen={modalOpen}
          isEditing={isEditing}
          modalType={modalType}
          newName={newName}
          setNewName={setNewName}
          placeOrder={placeOrder}
  setPlaceOrder={setPlaceOrder}
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
        />
      </main>
    </div>
  );
}
