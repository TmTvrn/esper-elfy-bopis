// Minimal CPU rasterizer for the paired previews. Adapted from the shared
// BOPIS Face Repairs viewer. The window basis looks down -Z with Y down.
#include <math.h>
#include <stdint.h>

void draw(int n, int w, int h, const double *v, const double *color,
          const int32_t *tri, double *depth, uint8_t *rgb, int transparent) {
    for (int i = 0; i < n; ++i) {
        const int32_t *t = tri + i*3;
        const double *a = v+t[0]*3, *b = v+t[1]*3, *c = v+t[2]*3;
        const double x1 = b[0]-a[0], x2 = c[0]-a[0];
        const double y1 = b[1]-a[1], y2 = c[1]-a[1];
        const double area = x1*y2-x2*y1;
        // Cull back faces for both materials.
        if (area >= -1e-8) continue;
        const int x0 = fmax(0,ceil(fmin(a[0],fmin(b[0],c[0]))));
        const int x1i = fmin(w-1,floor(fmax(a[0],fmax(b[0],c[0]))));
        const int y0 = fmax(0,ceil(fmin(a[1],fmin(b[1],c[1]))));
        const int y1i = fmin(h-1,floor(fmax(a[1],fmax(b[1],c[1]))));
        for (int y=y0; y<=y1i; ++y) for (int x=x0; x<=x1i; ++x) {
            const double px=x-a[0], py=y-a[1];
            const double u=(px*y2-py*x2)/area, q=(py*x1-px*y1)/area, r=1-u-q;
            if (u < -1e-9 || q < -1e-9 || r < -1e-9) continue;
            const double z=a[2]*r+b[2]*u+c[2]*q;
            const int l=x+w*y;
            if (z<depth[l]) continue;
            if (!transparent) depth[l]=z;
            const double *A=color+t[0]*4, *B=color+t[1]*4, *C=color+t[2]*4;
            const double alpha=transparent ? (r*A[3]+u*B[3]+q*C[3])/255.0 : 1;
            for (int j=0; j<3; ++j) {
                const double val=(r*A[j]+u*B[j]+q*C[j])/255.0;
                const double srgb=255*(val<=.0031308 ? 12.92*val : 1.055*pow(val,1/2.4)-.055);
                rgb[l*3+j]=fmin(255,fmax(0,round(srgb*alpha+(1-alpha)*rgb[l*3+j])));
            }
        }
    }
}
