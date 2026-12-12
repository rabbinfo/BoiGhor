// android/BoiGhorAdmin.kt
package com.rabbinfo.boighor.admin

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore

object BoiGhorAdminConfig {
    const val ADMIN_EMAIL = "mdrabbimia.info@gmail.com"
}

class AdminBookRepository(
    private val auth: FirebaseAuth = FirebaseAuth.getInstance(),
    private val db: FirebaseFirestore = FirebaseFirestore.getInstance()
) {
    fun isVerifiedAdmin(): Boolean {
        val user = auth.currentUser ?: return false
        return user.isEmailVerified &&
            user.email.equals(BoiGhorAdminConfig.ADMIN_EMAIL, ignoreCase = true)
    }

    fun publishBook(
        title: String,
        author: String,
        category: String,
        language: String,
        chapterContent: String,
        visibility: String = "public",
        onComplete: (Boolean, String) -> Unit
    ) {
        val user = auth.currentUser
        if (user == null || !isVerifiedAdmin()) {
            onComplete(false, "শুধুমাত্র অ্যাডমিন বই আপলোড করতে পারবেন।")
            return
        }

        val bookId = "book_${System.currentTimeMillis()}"
        val batch = db.batch()
        val bookRef = db.collection("books").document(bookId)

        batch.set(
            bookRef,
            mapOf(
                "title" to title.take(160),
                "author" to author.take(120),
                "category" to category,
                "language" to language,
                "description" to "$author রচিত $title",
                "coverTheme" to "emerald",
                "fileFormat" to "text",
                "pageCount" to maxOf(1, chapterContent.length / 1400),
                "chapterCount" to 1,
                "visibility" to visibility,
                "uploaderId" to user.uid,
                "uploaderName" to (user.displayName ?: "Admin"),
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            )
        )

        val chapterRef = bookRef.collection("chapters").document("ch_1")
        batch.set(
            chapterRef,
            mapOf(
                "bookId" to bookId,
                "chapterIndex" to 0,
                "title" to "অধ্যায় ১",
                "content" to chapterContent.take(150000),
                "uploaderId" to user.uid,
                "createdAt" to FieldValue.serverTimestamp()
            )
        )

        batch.commit()
            .addOnSuccessListener { onComplete(true, "সফলভাবে আপলোড হয়েছে") }
            .addOnFailureListener { e -> onComplete(false, e.localizedMessage ?: "ত্রুটি") }
    }
}

@Composable
fun AdminOnlyUploadGate(
    isAdmin: Boolean,
    content: @Composable () -> Unit
) {
    if (isAdmin) {
        content()
    } else {
        Surface(modifier = Modifier.fillMaxWidth().padding(16.dp)) {
            Text(
                text = "প্রাইভেট আপলোড লক: শুধুমাত্র অ্যাডমিন বই প্রকাশ করতে পারবেন।",
                style = MaterialTheme.typography.bodyMedium
            )
        }
    }
}
