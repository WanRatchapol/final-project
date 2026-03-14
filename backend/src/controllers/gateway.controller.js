import axios from 'axios';
import catchAsync from '../utils/catchAsync.js';

/**
 * Function 3.5: Simulation of Dynamic API and Reverse Proxy
 *
 * Demonstrates:
 *  - C1: Asynchronous Logic — fetch data from Public API using axios
 *  - C2: Transformation Success — transform raw API data into clean format
 *  - C3: Header Injection — inject custom headers (X-Student-ID) into response
 *  - C4: Robust Error Handling — return 502 Bad Gateway when upstream fails
 *  - C5: Dynamic Path — use req.params to route to different API resources
 */

// Public API base URL (JSONPlaceholder — free, no auth needed)
const UPSTREAM_API = 'https://jsonplaceholder.typicode.com';

/**
 * GET /api/gateway/:resource
 * e.g. /api/gateway/posts, /api/gateway/users, /api/gateway/todos
 *
 * Acts as a reverse proxy that fetches from the upstream API,
 * transforms the response, and injects custom headers.
 */
export const proxyResource = catchAsync(async (req, res, next) => {
  // C5: Dynamic Path — resource type from URL params
  const { resource } = req.params;
  const { id } = req.query; // optional: ?id=1 to fetch a single item

  const url = id
    ? `${UPSTREAM_API}/${resource}/${id}`
    : `${UPSTREAM_API}/${resource}`;

  let upstream;
  try {
    // C1: Asynchronous Logic — axios.get to external Public API
    upstream = await axios.get(url, { timeout: 8000 });
  } catch (err) {
    // C4: Robust Error Handling — 502 Bad Gateway when upstream fails
    const statusCode = err.response?.status || 502;
    return res.status(502).json({
      status: 'error',
      message: `Bad Gateway: upstream API returned ${statusCode}`,
      upstream: url,
    });
  }

  // C2: Transformation Success — transform raw data
  const rawData = upstream.data;
  const transformed = Array.isArray(rawData)
    ? transformList(rawData, resource)
    : transformSingle(rawData, resource);

  // C3: Header Injection — inject custom headers into response
  res.setHeader('X-Student-ID', process.env.STUDENT_ID || '67xxxxxxxx');
  res.setHeader('X-Gateway-Source', 'FairShare-API-Gateway');
  res.setHeader('X-Upstream-URL', url);
  res.setHeader('X-Transformed', 'true');

  return res.status(200).json({
    status: 'success',
    gateway: true,
    resource,
    count: Array.isArray(transformed) ? transformed.length : 1,
    data: transformed,
  });
});

/**
 * C2: Transform a list of items — flatten and rename fields.
 * Simulates how an API Gateway normalizes data from different services.
 */
const transformList = (items, resource) => {
  return items.slice(0, 10).map((item) => transformSingle(item, resource));
};

/**
 * C2: Transform a single item — normalize field names.
 */
const transformSingle = (item, resource) => {
  // Common fields
  const base = { id: item.id };

  switch (resource) {
    case 'posts':
      return {
        ...base,
        title: item.title?.toUpperCase(),
        summary: item.body?.substring(0, 80) + '...',
        authorId: item.userId,
      };
    case 'users':
      return {
        ...base,
        name: item.name,
        email: item.email,
        location: item.address
          ? `${item.address.street}, ${item.address.suite}, ${item.address.city}`
          : null,
        company: item.company?.name || null,
      };
    case 'todos':
      return {
        ...base,
        task: item.title,
        done: item.completed,
        assignee: item.userId,
      };
    default:
      // Pass through unknown resources with basic cleanup
      return { ...base, ...item };
  }
};

/**
 * GET /api/gateway/:resource/:id
 *
 * Fetch a single resource by ID from the upstream API.
 * C5: Dynamic Path — both :resource and :id from req.params
 */
export const proxyResourceById = catchAsync(async (req, res, next) => {
  const { resource, id } = req.params;
  const url = `${UPSTREAM_API}/${resource}/${id}`;

  let upstream;
  try {
    // C1: Asynchronous fetch
    upstream = await axios.get(url, { timeout: 8000 });
  } catch (err) {
    // C4: 502 Bad Gateway
    const statusCode = err.response?.status || 502;
    return res.status(502).json({
      status: 'error',
      message: `Bad Gateway: upstream API returned ${statusCode}`,
      upstream: url,
    });
  }

  // C2: Transform
  const transformed = transformSingle(upstream.data, resource);

  // C3: Header Injection
  res.setHeader('X-Student-ID', process.env.STUDENT_ID || '67xxxxxxxx');
  res.setHeader('X-Gateway-Source', 'FairShare-API-Gateway');
  res.setHeader('X-Upstream-URL', url);
  res.setHeader('X-Transformed', 'true');

  return res.status(200).json({
    status: 'success',
    gateway: true,
    resource,
    data: transformed,
  });
});
