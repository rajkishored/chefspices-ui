'use client'
import { assignRoutesApi, getAllRoutes, getUsers, removeRoutesApi } from '@/src/pages/api/api'
import { useEffect, useState } from 'react'

type Route = {
  id: string
  name: string
  assignedTo?: string
}

type Sales = {
  id: string
  name: string
}

export default function AssignRoute() {
  const [salesId, setSalesId] = useState<string>('s1')
  const [assigned, setAssigned] = useState<Set<string>>(new Set())
  const [salesList, setSalesList] = useState<Sales[]>([])
  const [routes, setRoutes] = useState<Route[]>([])

  const assignedCount = routes.filter(r => r.assignedTo === salesId || assigned.has(r.id)).length
const isDisabled = assignedCount === 4;
  const assignRoutee = async (routeId: string) => {
    try {
      const payload = {
        route_id: Number(routeId),
        user_id: Number(salesId),
      }
      if (Number.isNaN(payload.route_id) || Number.isNaN(payload.user_id)) {
        console.error('Invalid numeric ids', { routeId, salesId })
        alert('Cannot assign: invalid ids')
        return
      }

      console.log('payload', payload)
      const response = await assignRoutesApi(payload)
      console.log(response)

      alert(response.message)
      if (response.message === 'Sales still need to complete Registeration') {
        return
      }

      // mark assigned in local state (both the assigned set and the routes list)
      setAssigned(prev => {
        const copy = new Set(prev)
        copy.add(routeId)
        return copy
      })

      setRoutes(prev =>
        prev.map(r => (r.id === routeId ? { ...r, assignedTo: salesId } : r))
      )
    } catch (err) {
      console.log(err)
    }
  }

  const getUSers = async () => {
    try {
      const response = await getUsers()
      // normalize ids to strings
      setSalesList(
        response.users?.map((u: any) => (
            u.role.roleName == "salesMan" &&
            {
          id: String(u.id),
          name: u.name,
        }
    )) ?? []
      )
    } catch (err) {
      console.log(err)
    }
  }
  const getAllRoute = async () => {
    try {
      const response = await getAllRoutes()
      // Normalize route ids and capture assigned user id if present
      setRoutes(
        response.route?.map((r: any) => ({
          id: String(r.id),
          name: r.name,
          assignedTo: r.users?.id ? String(r.users.id) : undefined,
        })) ?? []
      )
       
    } catch (err) {
      console.log(err)
    }
  }

  useEffect(() => {
    getUSers()
    getAllRoute()
  }, [])

  const removeRoute = async (routeId: string) => {
    // update assigned set and clear assignedTo on route locally
     try {
      const payload = {
        route_id: Number(routeId),
        user_id: Number(salesId),
      }
      if (Number.isNaN(payload.route_id) || Number.isNaN(payload.user_id)) {
        console.error('Invalid numeric ids', { routeId, salesId })
        alert('Cannot assign: invalid ids')
        return
      }

      console.log('payload', payload)
      const response = await removeRoutesApi(payload)
      console.log(response)

      alert(response.message)
      if (response.message === 'Route unassigned successfully') {
        setAssigned(prev => {
        const copy = new Set(prev)
        copy.add(routeId)
        return copy
      })

      setRoutes(prev =>
        prev.map(r => (r.id === routeId ? { ...r, assignedTo: salesId } : r))
      )
     
      }
      else{
        alert(response.message)
      }

      // mark assigned in local state (both the assigned set and the routes list)
    
    } catch (err) {
      console.log(err)
    }


    setAssigned(prev => {
      const copy = new Set(prev)
      copy.delete(routeId)
      return copy
    })

    setRoutes(prev => prev.map(r => (r.id === routeId ? { ...r, assignedTo: undefined } : r)))
  }

  return (
    <div className="w-full flex justify-center p-6 bg-gray-50 min-h-full">
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-md p-6">
        {/* Header */}
        <h2 className="text-xl font-semibold text-gray-800 mb-6">
          Assign Routes to Sales
        </h2>

        {/* Sales Selector */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-600 mb-2">
            Select Sales Person
          </label>
          <select
            value={salesId}
            onChange={e =>{ setSalesId(e.target.value)}}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {salesList?.map(s => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <p className="text-sm text-gray-500 mt-2">Assigned routes: {assignedCount}</p>
        </div>

        {/* Routes List */}
        <div className="space-y-4">
          {routes?.map(route => {
            const isAssigned =
              assigned.has(route.id) || (route.assignedTo && route.assignedTo === salesId)

            return (
              <div
                key={route.id}
                className="flex items-center justify-between border rounded-lg px-4 py-3"
              >
                <div>
                  <p className="font-medium text-gray-800">{route.name}</p>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      isAssigned ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {isAssigned ? 'Assigned' : 'Not Assigned'}
                  </span>
                </div>

                {isAssigned ? (
                  <button
                    onClick={() => removeRoute(route.id)}
                    className="px-4 py-2 text-sm font-medium text-red-600 border border-red-200 rounded-md hover:bg-red-50"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    onClick={() => assignRoutee(route.id)}
                     disabled={isDisabled}
  className={`
    px-4 py-2 text-sm font-medium rounded-md transition
    ${isDisabled
      ? "bg-blue-300 text-white cursor-not-allowed"
      : "bg-blue-600 text-white hover:bg-blue-700"}
  `}>
                    Assign
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}