// Image preparation for InovaSole web build.
// - crop/resize the source photos for retina-friendly WebP output
//   (cwebp runs afterwards; alpha is preserved)
// The 3D insole poster in assets/models is produced by the 3D pipeline, not here.
// Run: swift assets/images/.tools/prep-images.swift <repo-root> <out-dir>

import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers

let args = CommandLine.arguments
let root = URL(fileURLWithPath: args.count > 1 ? args[1] : FileManager.default.currentDirectoryPath)
let out = URL(fileURLWithPath: args.count > 2 ? args[2] : root.appendingPathComponent("assets/images").path)
try? FileManager.default.createDirectory(at: out, withIntermediateDirectories: true)

func load(_ name: String) -> CGImage? {
    let url = root.appendingPathComponent(name)
    guard let src = CGImageSourceCreateWithURL(url as CFURL, nil) else { return nil }
    return CGImageSourceCreateImageAtIndex(src, 0, nil)
}

func context(_ w: Int, _ h: Int) -> CGContext? {
    let cs = CGColorSpaceCreateDeviceRGB()
    return CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4,
                     space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)
}

func writePNG(_ image: CGImage, _ name: String) {
    let url = out.appendingPathComponent(name)
    guard let dest = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil) else { return }
    CGImageDestinationAddImage(dest, image, nil)
    if CGImageDestinationFinalize(dest) {
        print("wrote \(url.lastPathComponent) \(image.width)x\(image.height)")
    }
}

/// Fit the image inside w x h (no upscale), returns a new bitmap.
func fit(_ image: CGImage, _ maxW: Int, _ maxH: Int) -> CGImage? {
    let scale = min(Double(maxW) / Double(image.width), Double(maxH) / Double(image.height), 1)
    let w = max(1, Int((Double(image.width) * scale).rounded()))
    let h = max(1, Int((Double(image.height) * scale).rounded()))
    guard let ctx = context(w, h) else { return nil }
    ctx.interpolationQuality = .high
    ctx.draw(image, in: CGRect(x: 0, y: 0, width: w, height: h))
    return ctx.makeImage()
}

// 1. Exploded insole (already has an alpha channel) -> resize only
if let src = load("vrstvy.png") {
    if let big = fit(src, 1100, 1100) { writePNG(big, "insole-exploded-1100.png") }
    if let small = fit(src, 560, 560) { writePNG(small, "insole-exploded-560.png") }
}

// 2. Portraits -> keep face framing, output 544 and 272 wide
let portraits: [(String, String)] = [
    ("vikotrg.PNG", "portrait-viktor"),
    ("Matouš.png", "portrait-matous"),
    ("tobi.png", "portrait-tobias"),
    ("vojta kalbza.png", "portrait-vojtech"),
]
for (source, base) in portraits {
    guard let src = load(source) else { print("missing \(source)"); continue }
    // crop to a 272:300 card ratio around the upper part of the portrait
    let targetRatio = 272.0 / 300.0
    let srcRatio = Double(src.width) / Double(src.height)
    var crop = CGRect(x: 0, y: 0, width: src.width, height: src.height)
    if srcRatio < targetRatio {
        let newH = Double(src.width) / targetRatio
        crop = CGRect(x: 0, y: 0, width: Double(src.width), height: newH)
    } else {
        let newW = Double(src.height) * targetRatio
        crop = CGRect(x: (Double(src.width) - newW) / 2, y: 0, width: newW, height: Double(src.height))
    }
    guard let cropped = src.cropping(to: crop) else { continue }
    if let big = fit(cropped, 544, 600) { writePNG(big, "\(base)-544.png") }
    if let small = fit(cropped, 272, 300) { writePNG(small, "\(base)-272.png") }
}

// 3. PCB, sketch, and the two alternative portraits used as press/blog imagery
if let pcb = load("pcb prototyp.png") {
    if let big = fit(pcb, 1200, 400) { writePNG(big, "pcb-1200.png") }
    if let small = fit(pcb, 600, 200) { writePNG(small, "pcb-600.png") }
}
if let sketch = load("nakres.jpg") {
    if let big = fit(sketch, 1600, 1600) { writePNG(big, "sketch-1600.png") }
    if let small = fit(sketch, 800, 800) { writePNG(small, "sketch-800.png") }
}
