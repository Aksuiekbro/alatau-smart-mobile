import ExpoModulesCore
import CoreML
import Foundation
import Vision

struct NativeDetectionPayload: Record {
  @Field var label: String = ""
  @Field var confidence: Double = 0
  @Field var bbox: [String: Double] = [:]

  init() {}

  init(label: String, confidence: Double, bbox: [String: Double]) {
    self.label = label
    self.confidence = confidence
    self.bbox = bbox
  }
}

struct NativeDetectionResponse: Record {
  @Field var detections: [NativeDetectionPayload] = []
  @Field var sourceLabel: String = ""
  @Field var statusNote: String?

  init() {}

  init(detections: [NativeDetectionPayload], sourceLabel: String, statusNote: String?) {
    self.detections = detections
    self.sourceLabel = sourceLabel
    self.statusNote = statusNote
  }
}

struct NativeVisionStatusPayload: Record {
  @Field var isAvailable: Bool = false
  @Field var runtime: String = ""
  @Field var modelName: String = ""
  @Field var statusNote: String?

  init() {}

  init(isAvailable: Bool, runtime: String, modelName: String, statusNote: String?) {
    self.isAvailable = isAvailable
    self.runtime = runtime
    self.modelName = modelName
    self.statusNote = statusNote
  }
}

public class AlatauVisionKitModule: Module {
  private let resourceBundleName = "AlatauVisionKitModels"

  public func definition() -> ModuleDefinition {
    Name("AlatauVisionKit")

    AsyncFunction("getStatusAsync") { (modelName: String?) -> NativeVisionStatusPayload in
      let resolvedModelName = self.sanitizeModelName(modelName)

      if self.findModelURL(named: resolvedModelName) != nil {
        return NativeVisionStatusPayload(
          isAvailable: true,
          runtime: "coreml",
          modelName: resolvedModelName,
          statusNote: "Core ML model bundle found."
        )
      }

      return NativeVisionStatusPayload(
        isAvailable: false,
        runtime: "coreml",
        modelName: resolvedModelName,
        statusNote: "Bundle \(resolvedModelName).mlmodelc was not found. Add the compiled Core ML model under modules/my-module/ios/Models."
      )
    }

    AsyncFunction("detectObjectsAsync") { (uri: String, modelName: String?) throws -> NativeDetectionResponse in
      let resolvedModelName = self.sanitizeModelName(modelName)
      guard let modelURL = self.findModelURL(named: resolvedModelName) else {
        throw NSError(
          domain: "AlatauVisionKit",
          code: 404,
          userInfo: [NSLocalizedDescriptionKey: "Core ML model \(resolvedModelName).mlmodelc was not found in the iOS bundle."]
        )
      }

      guard let imageURL = self.resolveImageURL(from: uri) else {
        throw NSError(
          domain: "AlatauVisionKit",
          code: 400,
          userInfo: [NSLocalizedDescriptionKey: "Image URL is invalid or inaccessible."]
        )
      }

      let visionModel = try VNCoreMLModel(for: MLModel(contentsOf: modelURL))
      let request = VNCoreMLRequest(model: visionModel)
      request.imageCropAndScaleOption = .scaleFill

      let handler = VNImageRequestHandler(url: imageURL)
      try handler.perform([request])

      let observations = (request.results as? [VNRecognizedObjectObservation]) ?? []
      let detections: [NativeDetectionPayload] = Array(observations.prefix(8)).compactMap { observation -> NativeDetectionPayload? in
        guard let topLabel = observation.labels.first else {
          return nil
        }

        return NativeDetectionPayload(
          label: topLabel.identifier,
          confidence: Double(topLabel.confidence),
          bbox: [
            "x1": Double(observation.boundingBox.minX),
            "y1": Double(observation.boundingBox.minY),
            "x2": Double(observation.boundingBox.maxX),
            "y2": Double(observation.boundingBox.maxY),
          ]
        )
      }

      return NativeDetectionResponse(
        detections: detections,
        sourceLabel: "Core ML (\(resolvedModelName))",
        statusNote: detections.isEmpty ? "The model ran, but no confident objects were returned for this frame." : nil
      )
    }
  }

  private func sanitizeModelName(_ modelName: String?) -> String {
    let raw = (modelName ?? "yolo26n").trimmingCharacters(in: .whitespacesAndNewlines)
    return raw.replacingOccurrences(of: ".mlmodelc", with: "")
  }

  private func resolveImageURL(from uri: String) -> URL? {
    guard let parsedURL = URL(string: uri) else {
      return URL(fileURLWithPath: uri)
    }

    if parsedURL.isFileURL {
      return parsedURL
    }

    if parsedURL.scheme == nil {
      return URL(fileURLWithPath: uri)
    }

    return parsedURL
  }

  private func findModelURL(named modelName: String) -> URL? {
    let fileManager = FileManager.default
    let bundleCandidates = candidateBundles()

    for bundle in bundleCandidates {
      if let direct = bundle.url(forResource: modelName, withExtension: "mlmodelc") {
        return direct
      }

      if let resourceURL = bundle.resourceURL,
         let enumerator = fileManager.enumerator(at: resourceURL, includingPropertiesForKeys: nil) {
        for case let fileURL as URL in enumerator {
          if fileURL.lastPathComponent == "\(modelName).mlmodelc" {
            return fileURL
          }
        }
      }
    }

    return nil
  }

  private func candidateBundles() -> [Bundle] {
    var bundles: [Bundle] = [
      Bundle.main,
      Bundle(for: AlatauVisionKitModule.self),
    ]

    let directResourceBundles = bundles.compactMap { bundle in
      bundle.url(forResource: resourceBundleName, withExtension: "bundle")
    }.compactMap(Bundle.init(url:))

    bundles.append(contentsOf: directResourceBundles)
    bundles.append(contentsOf: Bundle.allBundles)
    bundles.append(contentsOf: Bundle.allFrameworks)

    return Array(
      Dictionary(
        uniqueKeysWithValues: bundles.map { bundle in
          ((bundle.bundleURL as NSURL).standardizedFileURL.path, bundle)
        }
      ).values
    )
  }
}
