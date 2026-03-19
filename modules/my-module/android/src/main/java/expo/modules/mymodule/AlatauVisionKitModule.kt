package expo.modules.mymodule

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import org.tensorflow.lite.DataType
import org.tensorflow.lite.support.image.TensorImage
import org.tensorflow.lite.task.core.BaseOptions
import org.tensorflow.lite.task.vision.detector.Detection
import org.tensorflow.lite.task.vision.detector.ObjectDetector
import java.io.IOException
import java.util.Locale

private const val DEFAULT_MODEL_NAME = "yolo26n"
private const val MODEL_ASSET_ROOT = "models"
private const val MAX_RESULTS = 8
private const val NUM_THREADS = 2

class AlatauVisionKitModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("AlatauVisionKit")

    AsyncFunction("getStatusAsync") { modelName: String? ->
      AndroidYoloRuntime.getStatus(requireVisionContext(), modelName)
    }

    AsyncFunction("detectObjectsAsync") { uri: String, modelName: String? ->
      AndroidYoloRuntime.detectObjects(requireVisionContext(), uri, modelName)
    }

    // Keep the generated view surface unchanged for now.
    View(AlatauVisionKitView::class) {
      Prop("url") { view: AlatauVisionKitView, url: java.net.URL ->
        view.webView.loadUrl(url.toString())
      }
      Events("onLoad")
    }
  }

  private fun requireVisionContext(): Context {
    val context = appContext.reactContext ?: throw IllegalStateException("Android context is not ready.")
    return context.applicationContext
  }
}

private object AndroidYoloRuntime {
  @Volatile
  private var detector: ObjectDetector? = null

  @Volatile
  private var loadedAssetPath: String? = null

  fun getStatus(context: Context, requestedModelName: String?): Map<String, Any?> {
    val modelName = sanitizeModelName(requestedModelName)
    val assetPath = assetPathFor(modelName)

    if (!assetExists(context, assetPath)) {
      return statusPayload(
        isAvailable = false,
        runtime = "tflite",
        modelName = modelName,
        statusNote = "Android TFLite model asset $assetPath was not found. Add the compiled YOLO bundle under modules/my-module/android/src/main/assets/models.",
      )
    }

    return try {
      ensureDetector(context, assetPath)
      statusPayload(
        isAvailable = true,
        runtime = "tflite",
        modelName = modelName,
        statusNote = "Android TFLite model asset is available and ready.",
      )
    } catch (error: Throwable) {
      statusPayload(
        isAvailable = false,
        runtime = "tflite",
        modelName = modelName,
        statusNote = "Android TFLite detector could not be initialized: ${error.message ?: error::class.java.simpleName}",
      )
    }
  }

  fun detectObjects(context: Context, uri: String, requestedModelName: String?): Map<String, Any?> {
    val modelName = sanitizeModelName(requestedModelName)
    val assetPath = assetPathFor(modelName)

    if (!assetExists(context, assetPath)) {
      return detectionPayload(
        detections = emptyList(),
        sourceLabel = "TensorFlow Lite ($modelName) unavailable",
        statusNote = "Android TFLite model asset $assetPath was not found. Add the compiled YOLO bundle under modules/my-module/android/src/main/assets/models.",
      )
    }

    val detector = try {
      ensureDetector(context, assetPath)
    } catch (error: Throwable) {
      return detectionPayload(
        detections = emptyList(),
        sourceLabel = "TensorFlow Lite ($modelName) unavailable",
        statusNote = "Android TFLite detector could not be initialized: ${error.message ?: error::class.java.simpleName}",
      )
    }

    val bitmap = decodeBitmap(context, uri)
      ?: return detectionPayload(
        detections = emptyList(),
        sourceLabel = "TensorFlow Lite ($modelName) unavailable",
        statusNote = "The selected image URI could not be decoded for Android TFLite inference.",
      )

    val tensorImage = TensorImage(DataType.UINT8).apply {
      load(bitmap)
    }

    val detections = detector.detect(tensorImage)
      .take(MAX_RESULTS)
      .mapIndexedNotNull { index, detection -> mapDetection(detection, index) }

    return detectionPayload(
      detections = detections,
      sourceLabel = "TensorFlow Lite ($modelName)",
      statusNote = if (detections.isEmpty()) {
        "The model ran, but no confident objects were returned for this frame."
      } else {
        null
      },
    )
  }

  private fun ensureDetector(context: Context, assetPath: String): ObjectDetector {
    val cached = detector

    if (cached != null && loadedAssetPath == assetPath) {
      return cached
    }

    synchronized(this) {
      val synchronizedCached = detector

      if (synchronizedCached != null && loadedAssetPath == assetPath) {
        return synchronizedCached
      }

      val baseOptions = BaseOptions.builder()
        .setNumThreads(NUM_THREADS)
        .build()

      val options = ObjectDetector.ObjectDetectorOptions.builder()
        .setBaseOptions(baseOptions)
        .setMaxResults(MAX_RESULTS)
        .setScoreThreshold(0.35f)
        .build()

      val created = ObjectDetector.createFromFileAndOptions(context, assetPath, options)

      detector = created
      loadedAssetPath = assetPath

      return created
    }
  }

  private fun assetExists(context: Context, assetPath: String): Boolean {
    return try {
      context.assets.open(assetPath).use { }
      true
    } catch (_: IOException) {
      false
    }
  }

  private fun decodeBitmap(context: Context, rawUri: String): Bitmap? {
    val parsed = runCatching { Uri.parse(rawUri) }.getOrNull() ?: return null

    return when (parsed.scheme) {
      "file" -> BitmapFactory.decodeFile(parsed.path)
      "content" -> context.contentResolver.openInputStream(parsed)?.use { input ->
        BitmapFactory.decodeStream(input)
      }
      else -> context.contentResolver.openInputStream(parsed)?.use { input ->
        BitmapFactory.decodeStream(input)
      } ?: BitmapFactory.decodeFile(rawUri)
    }
  }

  private fun mapDetection(detection: Detection, index: Int): Map<String, Any?>? {
    val category = detection.categories.maxByOrNull { it.score } ?: return null
    val box = detection.boundingBox

    return mapOf(
      "id" to "android-detection-${index + 1}",
      "label" to (category.label.takeIf { it.isNotBlank() } ?: "object"),
      "confidence" to category.score.toDouble(),
      "bbox" to mapOf(
        "x1" to box.left.toDouble(),
        "y1" to box.top.toDouble(),
        "x2" to box.right.toDouble(),
        "y2" to box.bottom.toDouble(),
      ),
    )
  }

  private fun statusPayload(
    isAvailable: Boolean,
    runtime: String,
    modelName: String,
    statusNote: String?,
  ): Map<String, Any?> {
    return mapOf(
      "isAvailable" to isAvailable,
      "runtime" to runtime,
      "modelName" to modelName,
      "statusNote" to statusNote,
    )
  }

  private fun detectionPayload(
    detections: List<Map<String, Any?>>,
    sourceLabel: String,
    statusNote: String?,
  ): Map<String, Any?> {
    return mapOf(
      "detections" to detections,
      "sourceLabel" to sourceLabel,
      "statusNote" to statusNote,
    )
  }

  private fun assetPathFor(modelName: String): String {
    return "$MODEL_ASSET_ROOT/${modelName}.tflite"
  }

  private fun sanitizeModelName(modelName: String?): String {
    val raw = (modelName ?: DEFAULT_MODEL_NAME).trim().lowercase(Locale.US)
    val safe = raw.replace(Regex("[^a-z0-9._-]"), "")

    return if (safe.isBlank()) DEFAULT_MODEL_NAME else safe
  }
}
