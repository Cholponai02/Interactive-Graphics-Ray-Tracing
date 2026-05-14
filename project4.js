var raytraceFS = `
struct Ray {
	vec3 pos;
	vec3 dir;
};

struct Material {
	vec3  k_d;	// diffuse coefficient
	vec3  k_s;	// specular coefficient
	float n;	// specular exponent
};

struct Sphere {
	vec3     center;
	float    radius;
	Material mtl;
};

struct Light {
	vec3 position;
	vec3 intensity;
};

struct HitInfo {
	float    t;
	vec3     position;
	vec3     normal;
	Material mtl;
};

uniform Sphere spheres[ NUM_SPHERES ];
uniform Light  lights [ NUM_LIGHTS  ];
uniform samplerCube envMap;
uniform int bounceLimit;

bool IntersectRay( inout HitInfo hit, Ray ray );

// Shades the given point and returns the computed color.
vec3 Shade( Material mtl, vec3 position, vec3 normal, vec3 view )
{
	vec3 color = vec3(0,0,0);
	for ( int i=0; i<NUM_LIGHTS; ++i ) {
		vec3 L = normalize( lights[i].position - position );
		
		Ray shadowRay;
		shadowRay.pos = position + normal * 0.001;
		shadowRay.dir = L;
		
		HitInfo shadowHit;
		if ( !IntersectRay( shadowHit, shadowRay ) || shadowHit.t > length(lights[i].position - position) ) {
			float diffuse = max( dot( normal, L ), 0.0 );
			vec3 h = normalize( L + view );
			float specular = pow( max( dot( normal, h ), 0.0 ), mtl.n );
			
			color += (mtl.k_d * diffuse + mtl.k_s * specular) * lights[i].intensity;
		}
	}
	return color;
}

// Intersects the given ray with all spheres in the scene
bool IntersectRay( inout HitInfo hit, Ray ray )
{
	hit.t = 1e30;
	bool foundHit = false;
	
	for ( int i=0; i<NUM_SPHERES; ++i ) {
		vec3 oc = ray.pos - spheres[i].center;
		float a = dot( ray.dir, ray.dir );
		float b = 2.0 * dot( oc, ray.dir );
		float c = dot( oc, oc ) - spheres[i].radius * spheres[i].radius;
		float discriminant = b*b - 4.0*a*c;
		
		if ( discriminant > 0.0 ) {
			float t = (-b - sqrt(discriminant)) / (2.0*a);
			if ( t > 0.0 && t < hit.t ) {
				hit.t = t;
				hit.position = ray.pos + t * ray.dir;
				hit.normal = normalize( hit.position - spheres[i].center );
				hit.mtl = spheres[i].mtl;
				foundHit = true;
			}
		}
	}
	return foundHit;
}

// Given a ray, returns the shaded color where the ray intersects a sphere.
vec4 RayTracer( Ray ray )
{
	HitInfo hit;
	if ( IntersectRay( hit, ray ) ) {
		vec3 view = normalize( -ray.dir );
		vec3 clr = Shade( hit.mtl, hit.position, hit.normal, view );
		
		vec3 k_s_accumulator = hit.mtl.k_s;
		
		for ( int bounce=0; bounce<MAX_BOUNCES; ++bounce ) {
			if ( bounce >= bounceLimit ) break;
			if ( length(k_s_accumulator) <= 0.0 ) break;
			
			Ray reflectRay;
			reflectRay.dir = reflect( ray.dir, hit.normal );
			reflectRay.pos = hit.position + hit.normal * 0.001; 
			
			HitInfo reflectHit;
			if ( IntersectRay( reflectHit, reflectRay ) ) {
				vec3 v = normalize( -reflectRay.dir );
				vec3 localColor = Shade( reflectHit.mtl, reflectHit.position, reflectHit.normal, v );
				clr += k_s_accumulator * localColor;
				
				k_s_accumulator *= reflectHit.mtl.k_s;
				hit = reflectHit;
				ray = reflectRay;
			} else {
				clr += k_s_accumulator * textureCube( envMap, reflectRay.dir.xzy ).rgb;
				break;
			}
		}
		return vec4( clr, 1 );
	} else {
		return vec4( textureCube( envMap, ray.dir.xzy ).rgb, 0 );
	}
}
`;