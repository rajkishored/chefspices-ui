"use client";

import { useState } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

type Place = string;
type Route = { name: string; places: Place[] };
type City = { name: string; routes: Route[] };
type District = { name: string; cities: City[] };

export default function RouteSetupPage() {
  // ===================================
  // 🔹 DATA STATE
  // ===================================
  const [districts, setDistricts] = useState<District[]>([
    {
      name: "Chamarajanagar",
      cities: [
        {
          name: "Gundlupet",
          routes: [
            { name: "Route 1", places: ["Town A", "Town B"] },
            { name: "Route 2", places: ["Village X", "Village Y"] },
          ],
        },
      ],
    },
  ]);

  // Current selections
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedRoute, setSelectedRoute] = useState("");

  // Section-specific edit mode
  type EditSection = "district" | "city" | "route" | "place" | "";
  const [editSection, setEditSection] = useState<EditSection>("");

  // Modal control
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"district" | "city" | "route" | "place" | "">("");
  const [isEditing, setIsEditing] = useState(false);
  const [editTarget, setEditTarget] = useState("");
  const [newName, setNewName] = useState("");

  // Derived references
  const currentDistrict = districts.find((d) => d.name === selectedDistrict);
  const currentCity = currentDistrict?.cities.find((c) => c.name === selectedCity);
  const currentRoute = currentCity?.routes.find((r) => r.name === selectedRoute);

  // Utility to safely update nested structure
  const updateDistricts = (fn: (copy: District[]) => void) => {
    setDistricts((prev) => {
      const copy = JSON.parse(JSON.stringify(prev)) as District[];
      fn(copy);
      return copy;
    });
  };

  // ===================================
  // 🔹 CRUD LOGIC
  // ===================================
  const handleSave = () => {
    if (!newName.trim()) return;

    updateDistricts((copy) => {
      if (modalType === "district") {
        if (isEditing) {
          const d = copy.find((d) => d.name === editTarget);
          if (d) d.name = newName;
        } else {
          copy.push({ name: newName, cities: [] });
        }
      }

      if (modalType === "city" && currentDistrict) {
        const d = copy.find((d) => d.name === currentDistrict.name);
        if (!d) return;
        if (isEditing) {
          const c = d.cities.find((c) => c.name === editTarget);
          if (c) c.name = newName;
        } else {
          d.cities.push({ name: newName, routes: [] });
        }
      }

      if (modalType === "route" && currentCity) {
        const d = copy.find((d) => d.name === currentDistrict?.name);
        const c = d?.cities.find((c) => c.name === currentCity.name);
        if (!c) return;
        if (isEditing) {
          const r = c.routes.find((r) => r.name === editTarget);
          if (r) r.name = newName;
        } else {
          c.routes.push({ name: newName, places: [] });
        }
      }

      if (modalType === "place" && currentRoute) {
        const d = copy.find((d) => d.name === currentDistrict?.name);
        const c = d?.cities.find((c) => c.name === currentCity?.name);
        const r = c?.routes.find((r) => r.name === currentRoute.name);
        if (!r) return;
        if (isEditing) {
          const i = r.places.indexOf(editTarget);
          if (i >= 0) r.places[i] = newName;
        } else {
          r.places.push(newName);
        }
      }
    });

    setModalOpen(false);
    setIsEditing(false);
    setNewName("");
  };

  const handleDelete = (type: string, name: string) => {
    updateDistricts((copy) => {
      if (type === "district") {
        const i = copy.findIndex((d) => d.name === name);
        if (i >= 0) copy.splice(i, 1);
        if (selectedDistrict === name) {
          setSelectedDistrict("");
          setSelectedCity("");
          setSelectedRoute("");
        }
      }

      if (type === "city" && currentDistrict) {
        const d = copy.find((d) => d.name === currentDistrict.name);
        if (d) d.cities = d.cities.filter((c) => c.name !== name);
      }

      if (type === "route" && currentCity) {
        const d = copy.find((d) => d.name === currentDistrict?.name);
        const c = d?.cities.find((c) => c.name === currentCity.name);
        if (c) c.routes = c.routes.filter((r) => r.name !== name);
      }

      if (type === "place" && currentRoute) {
        const d = copy.find((d) => d.name === currentDistrict?.name);
        const c = d?.cities.find((c) => c.name === currentCity?.name);
        const r = c?.routes.find((r) => r.name === currentRoute.name);
        if (r) r.places = r.places.filter((p) => p !== name);
      }
    });
  };

  const handleDragEnd = (result: any) => {
    if (!result.destination || !currentRoute) return;
    updateDistricts((copy) => {
      const d = copy.find((d) => d.name === currentDistrict?.name);
      const c = d?.cities.find((c) => c.name === currentCity?.name);
      const r = c?.routes.find((r) => r.name === currentRoute.name);
      if (!r) return;
      const items = Array.from(r.places);
      const [moved] = items.splice(result.source.index, 1);
      items.splice(result.destination.index, 0, moved);
      r.places = items;
    });
  };

  // ===================================
  // 🔹 UI HELPERS
  // ===================================
  const openModal = (type: typeof modalType, edit = false, name = "") => {
    setModalType(type);
    setIsEditing(edit);
    setEditTarget(name);
    setNewName(edit ? name : "");
    setModalOpen(true);
  };

  const Modal = () =>
    modalOpen && (
     <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-white p-6 rounded-lg shadow-lg w-96">
          <h3 className="text-lg font-semibold mb-4">
            {isEditing ? "Edit" : "Add New"} {modalType}
          </h3>
          <input
            type="text"
            className="w-full border p-2 rounded-md mb-4 focus:ring-2 focus:ring-blue-400"
            placeholder={`Enter ${modalType} name`}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            autoFocus
          />
          <div className="flex justify-end gap-2">
            <button
              className="px-4 py-2 border rounded-md"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              onClick={handleSave}
            >
              Save
            </button>
          </div>
        </div>
      </div>
    );

  const ManageCard = ({
    title,
    items,
    type,
  }: {
    title: string;
    items: string[];
    type: typeof modalType;
  }) => (
    <div className="bg-white rounded-lg shadow-sm border p-4 mb-5">
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-semibold text-gray-700">{title}</h3>
        <button
          onClick={() => openModal(type)}
          className="bg-blue-600 text-white px-3 py-1 text-sm rounded-md hover:bg-blue-700"
        >
          + Add
        </button>
      </div>
      <ul className="divide-y">
        {items.map((item) => (
          <li
            key={item}
            className="py-2 flex justify-between items-center hover:bg-gray-50 px-2 rounded"
          >
            <span>{item}</span>
            <div className="flex gap-2">
              <button
                onClick={() => openModal(type, true, item)}
                className="text-blue-600 hover:text-blue-800"
              >
                ✏️
              </button>
              <button
                onClick={() => handleDelete(type, item)}
                className="text-red-600 hover:text-red-800"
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
  // 🔹 MAIN UI
  // ===================================
  return (
    <div className="w-full bg-gray-50 border-t-1 border-t-green-600 shadow-xl flex justify-center min-h-[100%] rounded-xl">
      <main className="w-full max-w-3xl p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">🧭 Route Setup</h1>

        {/* DISTRICT SECTION */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-semibold text-lg">Districts</h2>
          <button
            onClick={() =>
              setEditSection(editSection === "district" ? "" : "district")
            }
            className={`px-3 py-1 rounded text-white ${
              editSection === "district" ? "bg-red-600" : "bg-blue-600"
            }`}
          >
            {editSection === "district" ? "Exit Edit" : "Edit"}
          </button>
        </div>
        {editSection === "district" && (
          <ManageCard
            title="Districts"
            type="district"
            items={districts.map((d) => d.name)}
          />
        )}

        {/* DISTRICT SELECT */}
        <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
          <label className="block text-sm font-medium mb-2">District</label>
          <select
            value={selectedDistrict}
            onChange={(e) => {
              setSelectedDistrict(e.target.value);
              setSelectedCity("");
              setSelectedRoute("");
            }}
            className="w-full border rounded-md p-2 focus:ring-2 focus:ring-blue-400"
          >
            <option value="">Select District</option>
            {districts.map((d) => (
              <option key={d.name}>{d.name}</option>
            ))}
          </select>
        </div>

        {/* CITY SECTION */}
        {selectedDistrict && (
          <>
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-semibold text-lg">Cities</h2>
              <button
                onClick={() =>
                  setEditSection(editSection === "city" ? "" : "city")
                }
                className={`px-3 py-1 rounded text-white ${
                  editSection === "city" ? "bg-red-600" : "bg-blue-600"
                }`}
              >
                {editSection === "city" ? "Exit Edit" : "Edit"}
              </button>
            </div>
            {editSection === "city" && (
              <ManageCard
                title="Cities"
                type="city"
                items={currentDistrict?.cities.map((c) => c.name) || []}
              />
            )}

            {/* CITY SELECT */}
            <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
              <label className="block text-sm font-medium mb-2">City</label>
              <select
                value={selectedCity}
                onChange={(e) => {
                  setSelectedCity(e.target.value);
                  setSelectedRoute("");
                }}
                className="w-full border rounded-md p-2 focus:ring-2 focus:ring-blue-400"
              >
                <option value="">Select City</option>
                {currentDistrict?.cities.map((c) => (
                  <option key={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
          </>
        )}

        {/* ROUTE SECTION */}
        {selectedCity && (
          <>
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-semibold text-lg">Routes</h2>
              <button
                onClick={() =>
                  setEditSection(editSection === "route" ? "" : "route")
                }
                className={`px-3 py-1 rounded text-white ${
                  editSection === "route" ? "bg-red-600" : "bg-blue-600"
                }`}
              >
                {editSection === "route" ? "Exit Edit" : "Edit"}
              </button>
            </div>
            {editSection === "route" && (
              <ManageCard
                title="Routes"
                type="route"
                items={currentCity?.routes.map((r) => r.name) || []}
              />
            )}

            {/* ROUTE SELECT */}
            <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
              <label className="block text-sm font-medium mb-2">Route</label>
              <select
                value={selectedRoute}
                onChange={(e) => setSelectedRoute(e.target.value)}
                className="w-full border rounded-md p-2 focus:ring-2 focus:ring-blue-400"
              >
                <option value="">Select Route</option>
                {currentCity?.routes.map((r) => (
                  <option key={r.name}>{r.name}</option>
                ))}
              </select>
            </div>
          </>
        )}

        {/* PLACE SECTION */}
        {selectedRoute && (
          <>
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-semibold text-lg">Places</h2>
              <button
                onClick={() =>
                  setEditSection(editSection === "place" ? "" : "place")
                }
                className={`px-3 py-1 rounded text-white ${
                  editSection === "place" ? "bg-red-600" : "bg-blue-600"
                }`}
              >
                {editSection === "place" ? "Exit Edit" : "Edit"}
              </button>
            </div>
            {editSection === "place" ? (
              <ManageCard
                title="Places"
                type="place"
                items={currentRoute?.places || []}
              />
            ) : (
              <DragDropContext onDragEnd={handleDragEnd}>
                <Droppable droppableId="places">
                  {(provided) => (
                    <ul
                      className="bg-white rounded-lg shadow-sm border p-4 mb-6 divide-y"
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                    >
                      {currentRoute?.places.map((place, index) => (
                        <Draggable
                          key={place}
                          draggableId={place}
                          index={index}
                        >
                          {(provided) => (
                            <li
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className="p-2 hover:bg-gray-50 flex justify-between items-center"
                            >
                              <span>{index + 1}.{place}</span>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => openModal("place", true, place)}
                                  className="text-blue-600 hover:text-blue-800"
                                >
                                  ✏️
                                </button>
                                <button
                                  onClick={() => handleDelete("place", place)}
                                  className="text-red-600 hover:text-red-800"
                                >
                                  🗑️
                                </button>
                              </div>
                            </li>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </ul>
                  )}
                </Droppable>
              </DragDropContext>
            )}
          </>
        )}

        {/* MODAL */}
        <Modal />
      </main>
    </div>
  );
}
