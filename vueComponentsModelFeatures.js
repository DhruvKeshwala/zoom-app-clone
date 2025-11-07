// MODEL-specific Features Components
// Poll Creation, Bidding System, Custom Gifts, Tip Items Management

(function() {
const { defineComponent, ref, onMounted } = Vue;

// ============================================
// POLL CREATION COMPONENT
// ============================================
const PollCreationPanel = defineComponent({
  name: "PollCreationPanel",
  setup() {
    const pollTitle = ref('');
    const pollOptions = ref(['', '']);
    const pollDuration = ref(60); // seconds
    const isCreating = ref(false);

    function addOption() {
      if (pollOptions.value.length < 6) {
        pollOptions.value.push('');
      }
    }

    function removeOption(index) {
      if (pollOptions.value.length > 2) {
        pollOptions.value.splice(index, 1);
      }
    }

    function createPoll() {
      if (!pollTitle.value.trim()) {
        alert('Please enter a poll title');
        return;
      }

      const validOptions = pollOptions.value.filter(opt => opt.trim());
      if (validOptions.length < 2) {
        alert('Please add at least 2 poll options');
        return;
      }

      isCreating.value = true;

      const pollData = {
        flag: 'poll',
        payload: {
          title: pollTitle.value,
          options: validOptions,
          duration: pollDuration.value,
          target: 'all',
          createdAt: Date.now()
        }
      };

      // Dispatch event to send poll via socket
      window.dispatchEvent(
        new CustomEvent('sendPoll', { detail: pollData })
      );

      // Also dispatch for local rendering
      window.dispatchEvent(
        new CustomEvent('ingest-poll', { detail: pollData })
      );

      // Reset form
      setTimeout(() => {
        pollTitle.value = '';
        pollOptions.value = ['', ''];
        pollDuration.value = 60;
        isCreating.value = false;
        window.vueState.setActivePanel('chat');
      }, 500);
    }

    return {
      meeting: window.vueState.meeting,
      pollTitle,
      pollOptions,
      pollDuration,
      isCreating,
      addOption,
      removeOption,
      createPoll,
      setActivePanel: window.vueState.setActivePanel
    };
  },
  template: `
    <aside data-poll-panel class="z-[99999] flex flex-col justify-between lg:w-96 h-screen sm:h-full lg:h-full md:h-[730px] absolute lg:relative overflow-y-auto bg-black/50 shadow-control lg:flex w-full backdrop-blur-md flex-col">
      <div class="p-4 bg-black/50 rounded-lg flex-1 h-full">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-[#EAECF0] font-bold text-lg">Create Poll</h2>
          <span @click="setActivePanel('chat');" class="text-white cursor-pointer text-sm">Cancel</span>
        </div>

        <div class="space-y-4">
          <!-- Poll Title -->
          <div>
            <label class="block text-white text-sm font-medium mb-2">Poll Question</label>
            <input
              v-model="pollTitle"
              type="text"
              placeholder="Enter your poll question..."
              class="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-[#07F468]"
            />
          </div>

          <!-- Poll Options -->
          <div>
            <label class="block text-white text-sm font-medium mb-2">Options</label>
            <div class="space-y-2">
              <div
                v-for="(option, index) in pollOptions"
                :key="index"
                class="flex items-center gap-2"
              >
                <input
                  v-model="pollOptions[index]"
                  type="text"
                  :placeholder="'Option ' + (index + 1)"
                  class="flex-1 px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-[#07F468]"
                />
                <button
                  v-if="pollOptions.length > 2"
                  @click="removeOption(index)"
                  class="px-3 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30"
                >
                  ×
                </button>
              </div>
            </div>
            <button
              v-if="pollOptions.length < 6"
              @click="addOption"
              class="mt-2 px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 text-sm"
            >
              + Add Option
            </button>
          </div>

          <!-- Poll Duration -->
          <div>
            <label class="block text-white text-sm font-medium mb-2">Duration (seconds)</label>
            <input
              v-model.number="pollDuration"
              type="number"
              min="10"
              max="300"
              class="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-[#07F468]"
            />
          </div>
        </div>

        <!-- Create Button -->
        <div class="absolute left-0 bottom-0 p-4 w-full z-10">
          <button
            @click="createPoll"
            :disabled="isCreating"
            class="px-4 py-[10px] bg-[#07F468] text-black text-sm rounded-full w-full font-semibold disabled:opacity-50"
          >
            {{ isCreating ? 'Creating...' : 'Create Poll' }}
          </button>
        </div>
      </div>
    </aside>
  `
});

// ============================================
// BIDDING SYSTEM COMPONENT
// ============================================
const BiddingPanel = defineComponent({
  name: "BiddingPanel",
  setup() {
    const bidTitle = ref('');
    const bidDescription = ref('');
    const startingBid = ref(0);
    const bidIncrement = ref(5);
    const duration = ref(300); // 5 minutes default
    const currentBids = ref([]);
    const highestBid = ref(0);
    const isActive = ref(false);

    function startBidding() {
      if (!bidTitle.value.trim()) {
        alert('Please enter a bidding title');
        return;
      }

      if (startingBid.value <= 0) {
        alert('Starting bid must be greater than 0');
        return;
      }

      isActive.value = true;
      highestBid.value = startingBid.value;

      const bidData = {
        flag: 'bidding',
        payload: {
          title: bidTitle.value,
          description: bidDescription.value,
          startingBid: startingBid.value,
          bidIncrement: bidIncrement.value,
          currentBid: startingBid.value,
          duration: duration.value,
          target: 'all',
          createdAt: Date.now()
        }
      };

      // Dispatch event to start bidding
      window.dispatchEvent(
        new CustomEvent('startBidding', { detail: bidData })
      );

      window.dispatchEvent(
        new CustomEvent('ingest-bidding', { detail: bidData })
      );

      window.vueState.setActivePanel('chat');
    }

    function placeBid() {
      const bidAmount = highestBid.value + bidIncrement.value;
      
      const bidData = {
        flag: 'bid',
        payload: {
          amount: bidAmount,
          timestamp: Date.now()
        }
      };

      window.dispatchEvent(
        new CustomEvent('placeBid', { detail: bidData })
      );

      highestBid.value = bidAmount;
      currentBids.value.push({
        amount: bidAmount,
        timestamp: Date.now()
      });
    }

    return {
      meeting: window.vueState.meeting,
      bidTitle,
      bidDescription,
      startingBid,
      bidIncrement,
      duration,
      currentBids,
      highestBid,
      isActive,
      startBidding,
      placeBid,
      setActivePanel: window.vueState.setActivePanel
    };
  },
  template: `
    <aside data-bidding-panel class="z-[99999] flex flex-col justify-between lg:w-96 h-screen sm:h-full lg:h-full md:h-[730px] absolute lg:relative overflow-y-auto bg-black/50 shadow-control lg:flex w-full backdrop-blur-md flex-col">
      <div class="p-4 bg-black/50 rounded-lg flex-1 h-full">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-[#EAECF0] font-bold text-lg">Start Bidding</h2>
          <span @click="setActivePanel('chat');" class="text-white cursor-pointer text-sm">Cancel</span>
        </div>

        <div class="space-y-4">
          <!-- Bidding Title -->
          <div>
            <label class="block text-white text-sm font-medium mb-2">Title</label>
            <input
              v-model="bidTitle"
              type="text"
              placeholder="Enter bidding title..."
              class="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-[#07F468]"
            />
          </div>

          <!-- Description -->
          <div>
            <label class="block text-white text-sm font-medium mb-2">Description</label>
            <textarea
              v-model="bidDescription"
              placeholder="Enter bidding description..."
              rows="3"
              class="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-[#07F468] resize-none"
            ></textarea>
          </div>

          <!-- Starting Bid -->
          <div>
            <label class="block text-white text-sm font-medium mb-2">Starting Bid (USD)</label>
            <input
              v-model.number="startingBid"
              type="number"
              min="0"
              step="0.01"
              class="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-[#07F468]"
            />
          </div>

          <!-- Bid Increment -->
          <div>
            <label class="block text-white text-sm font-medium mb-2">Bid Increment (USD)</label>
            <input
              v-model.number="bidIncrement"
              type="number"
              min="1"
              step="0.01"
              class="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-[#07F468]"
            />
          </div>

          <!-- Duration -->
          <div>
            <label class="block text-white text-sm font-medium mb-2">Duration (seconds)</label>
            <input
              v-model.number="duration"
              type="number"
              min="60"
              max="3600"
              class="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-[#07F468]"
            />
          </div>

          <!-- Current Bids Display -->
          <div v-if="isActive" class="mt-4 p-4 bg-white/5 rounded-lg">
            <h3 class="text-white font-semibold mb-2">Current Highest Bid</h3>
            <p class="text-[#07F468] text-2xl font-bold">\${{ highestBid.toFixed(2) }}</p>
            <button
              @click="placeBid"
              class="mt-2 px-4 py-2 bg-[#FF0066] text-white rounded-lg hover:bg-[#FF0066]/80 text-sm font-semibold w-full"
            >
              Place Bid (\${{ (highestBid + bidIncrement).toFixed(2) }})
            </button>
          </div>
        </div>

        <!-- Start Bidding Button -->
        <div class="absolute left-0 bottom-0 p-4 w-full z-10">
          <button
            v-if="!isActive"
            @click="startBidding"
            class="px-4 py-[10px] bg-[#07F468] text-black text-sm rounded-full w-full font-semibold"
          >
            Start Bidding
          </button>
        </div>
      </div>
    </aside>
  `
});

// ============================================
// CUSTOM GIFT CREATION COMPONENT
// ============================================
const CustomGiftCreationPanel = defineComponent({
  name: "CustomGiftCreationPanel",
  setup() {
    const giftName = ref('');
    const giftDescription = ref('');
    const giftPrice = ref(0);
    const giftImage = ref('');
    const customGifts = ref([]);

    function addCustomGift() {
      if (!giftName.value.trim()) {
        alert('Please enter a gift name');
        return;
      }

      if (giftPrice.value <= 0) {
        alert('Gift price must be greater than 0');
        return;
      }

      const newGift = {
        id: Date.now(),
        name: giftName.value,
        description: giftDescription.value,
        price: giftPrice.value,
        image: giftImage.value || 'https://picsum.photos/seed/gift/200/200',
        isCustom: true
      };

      customGifts.value.push(newGift);

      // Dispatch event to save custom gift
      window.dispatchEvent(
        new CustomEvent('customGiftCreated', { detail: newGift })
      );

      // Reset form
      giftName.value = '';
      giftDescription.value = '';
      giftPrice.value = 0;
      giftImage.value = '';

      alert('Custom gift created successfully!');
    }

    function sendGift(gift) {
      const giftData = {
        flag: 'gift',
        payload: {
          giftId: gift.id,
          giftName: gift.name,
          price: gift.price,
          qty: 1,
          target: 'all',
          isCustom: true
        }
      };

      window.dispatchEvent(
        new CustomEvent('sendGift', { detail: giftData })
      );

      window.dispatchEvent(
        new CustomEvent('ingest-gift', { detail: giftData })
      );

      window.vueState.setActivePanel('chat');
    }

    return {
      meeting: window.vueState.meeting,
      giftName,
      giftDescription,
      giftPrice,
      giftImage,
      customGifts,
      addCustomGift,
      sendGift,
      setActivePanel: window.vueState.setActivePanel
    };
  },
  template: `
    <aside data-custom-gift-panel class="z-[99999] flex flex-col justify-between lg:w-96 h-screen sm:h-full lg:h-full md:h-[730px] absolute lg:relative overflow-y-auto bg-black/50 shadow-control lg:flex w-full backdrop-blur-md flex-col">
      <div class="p-4 bg-black/50 rounded-lg flex-1 h-full">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-[#EAECF0] font-bold text-lg">Create Custom Gift</h2>
          <span @click="setActivePanel('chat');" class="text-white cursor-pointer text-sm">Cancel</span>
        </div>

        <div class="space-y-4">
          <!-- Gift Name -->
          <div>
            <label class="block text-white text-sm font-medium mb-2">Gift Name</label>
            <input
              v-model="giftName"
              type="text"
              placeholder="Enter gift name..."
              class="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-[#07F468]"
            />
          </div>

          <!-- Description -->
          <div>
            <label class="block text-white text-sm font-medium mb-2">Description</label>
            <textarea
              v-model="giftDescription"
              placeholder="Enter gift description..."
              rows="2"
              class="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-[#07F468] resize-none"
            ></textarea>
          </div>

          <!-- Price -->
          <div>
            <label class="block text-white text-sm font-medium mb-2">Price (USD)</label>
            <input
              v-model.number="giftPrice"
              type="number"
              min="0"
              step="0.01"
              class="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-[#07F468]"
            />
          </div>

          <!-- Image URL -->
          <div>
            <label class="block text-white text-sm font-medium mb-2">Image URL (optional)</label>
            <input
              v-model="giftImage"
              type="url"
              placeholder="https://..."
              class="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-[#07F468]"
            />
          </div>

          <!-- Create Button -->
          <button
            @click="addCustomGift"
            class="w-full px-4 py-[10px] bg-[#07F468] text-black text-sm rounded-full font-semibold"
          >
            Create Gift
          </button>

          <!-- Custom Gifts List -->
          <div v-if="customGifts.length > 0" class="mt-6">
            <h3 class="text-white font-semibold mb-2">Your Custom Gifts</h3>
            <div class="space-y-2">
              <div
                v-for="gift in customGifts"
                :key="gift.id"
                class="p-3 bg-white/5 rounded-lg flex items-center justify-between"
              >
                <div class="flex items-center gap-3">
                  <img :src="gift.image" :alt="gift.name" class="w-12 h-12 rounded-lg object-cover" />
                  <div>
                    <p class="text-white font-medium">{{ gift.name }}</p>
                    <p class="text-white/60 text-sm">\${{ gift.price.toFixed(2) }}</p>
                  </div>
                </div>
                <button
                  @click="sendGift(gift)"
                  class="px-3 py-1 bg-[#07F468] text-black rounded-lg text-sm font-semibold"
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  `
});

// ============================================
// TIP ITEMS MANAGEMENT COMPONENT
// ============================================
const TipItemsManagementPanel = defineComponent({
  name: "TipItemsManagementPanel",
  setup() {
    const tipItemName = ref('');
    const tipItemDescription = ref('');
    const tipItemPrice = ref(0);
    const tipItems = ref([]);

    function addTipItem() {
      if (!tipItemName.value.trim()) {
        alert('Please enter a tip item name');
        return;
      }

      if (tipItemPrice.value <= 0) {
        alert('Tip item price must be greater than 0');
        return;
      }

      const newTipItem = {
        id: Date.now(),
        name: tipItemName.value,
        description: tipItemDescription.value,
        price: tipItemPrice.value,
        createdAt: Date.now()
      };

      tipItems.value.push(newTipItem);

      // Dispatch event to save tip item
      window.dispatchEvent(
        new CustomEvent('tipItemCreated', { detail: newTipItem })
      );

      // Reset form
      tipItemName.value = '';
      tipItemDescription.value = '';
      tipItemPrice.value = 0;

      alert('Tip item created successfully!');
    }

    function deleteTipItem(itemId) {
      tipItems.value = tipItems.value.filter(item => item.id !== itemId);
      
      window.dispatchEvent(
        new CustomEvent('tipItemDeleted', { detail: { id: itemId } })
      );
    }

    function sendTipItem(item) {
      const tipData = {
        flag: 'tip',
        payload: {
          tipItemId: item.id,
          tipItemName: item.name,
          amount: item.price,
          currency: 'USD',
          target: 'all'
        }
      };

      window.dispatchEvent(
        new CustomEvent('sendTip', { detail: tipData })
      );

      window.dispatchEvent(
        new CustomEvent('ingest-tip', { detail: tipData })
      );

      window.vueState.setActivePanel('chat');
    }

    return {
      meeting: window.vueState.meeting,
      tipItemName,
      tipItemDescription,
      tipItemPrice,
      tipItems,
      addTipItem,
      deleteTipItem,
      sendTipItem,
      setActivePanel: window.vueState.setActivePanel
    };
  },
  template: `
    <aside data-tip-items-panel class="z-[99999] flex flex-col justify-between lg:w-96 h-screen sm:h-full lg:h-full md:h-[730px] absolute lg:relative overflow-y-auto bg-black/50 shadow-control lg:flex w-full backdrop-blur-md flex-col">
      <div class="p-4 bg-black/50 rounded-lg flex-1 h-full">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-[#EAECF0] font-bold text-lg">Manage Tip Items</h2>
          <span @click="setActivePanel('chat');" class="text-white cursor-pointer text-sm">Cancel</span>
        </div>

        <div class="space-y-4">
          <!-- Tip Item Name -->
          <div>
            <label class="block text-white text-sm font-medium mb-2">Item Name</label>
            <input
              v-model="tipItemName"
              type="text"
              placeholder="Enter tip item name..."
              class="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-[#07F468]"
            />
          </div>

          <!-- Description -->
          <div>
            <label class="block text-white text-sm font-medium mb-2">Description</label>
            <textarea
              v-model="tipItemDescription"
              placeholder="Enter item description..."
              rows="2"
              class="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-[#07F468] resize-none"
            ></textarea>
          </div>

          <!-- Price -->
          <div>
            <label class="block text-white text-sm font-medium mb-2">Price (USD)</label>
            <input
              v-model.number="tipItemPrice"
              type="number"
              min="0"
              step="0.01"
              class="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-[#07F468]"
            />
          </div>

          <!-- Add Button -->
          <button
            @click="addTipItem"
            class="w-full px-4 py-[10px] bg-[#07F468] text-black text-sm rounded-full font-semibold"
          >
            Add Tip Item
          </button>

          <!-- Tip Items List -->
          <div v-if="tipItems.length > 0" class="mt-6">
            <h3 class="text-white font-semibold mb-2">Your Tip Items</h3>
            <div class="space-y-2">
              <div
                v-for="item in tipItems"
                :key="item.id"
                class="p-3 bg-white/5 rounded-lg"
              >
                <div class="flex items-center justify-between mb-2">
                  <div>
                    <p class="text-white font-medium">{{ item.name }}</p>
                    <p class="text-white/60 text-sm">{{ item.description }}</p>
                    <p class="text-[#07F468] font-semibold mt-1">\${{ item.price.toFixed(2) }}</p>
                  </div>
                  <button
                    @click="deleteTipItem(item.id)"
                    class="px-2 py-1 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 text-sm"
                  >
                    Delete
                  </button>
                </div>
                <button
                  @click="sendTipItem(item)"
                  class="w-full px-3 py-1 bg-[#07F468] text-black rounded-lg text-sm font-semibold"
                >
                  Send to Chat
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  `
});

// ============================================
// PROFILE VIEW COMPONENT
// ============================================
const ProfileViewPanel = defineComponent({
  name: "ProfileViewPanel",
  setup() {
    const userProfile = ref({
      name: 'User Name',
      username: '@username',
      avatar: 'https://picsum.photos/seed/user/200/200',
      bio: 'User bio goes here',
      followers: 0,
      following: 0,
      isVerified: false
    });

    function openProfile() {
      // This would typically open a full profile view
      // For now, we'll just show the profile panel
      window.dispatchEvent(
        new CustomEvent('openProfile', { detail: userProfile.value })
      );
    }

    return {
      meeting: window.vueState.meeting,
      userProfile,
      openProfile,
      setActivePanel: window.vueState.setActivePanel
    };
  },
  template: `
    <aside data-profile-panel class="z-[99999] flex flex-col justify-between lg:w-80 h-screen sm:h-full lg:h-full md:h-[730px] absolute lg:relative overflow-y-auto bg-black/50 shadow-control lg:flex w-full backdrop-blur-md flex-col">
      <div class="p-4 bg-black/50 rounded-lg flex-1 h-full">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-[#EAECF0] font-bold text-lg">Profile</h2>
          <span @click="setActivePanel('chat');" class="text-white cursor-pointer text-sm">Close</span>
        </div>

        <div class="space-y-4">
          <!-- Profile Header -->
          <div class="text-center">
            <img
              :src="userProfile.avatar"
              :alt="userProfile.name"
              class="w-24 h-24 rounded-full mx-auto mb-3 object-cover"
            />
            <div class="flex items-center justify-center gap-2">
              <h3 class="text-white font-bold text-lg">{{ userProfile.name }}</h3>
              <svg v-if="userProfile.isVerified" width="20" height="20" viewBox="0 0 24 24" fill="#07F468">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
            </div>
            <p class="text-white/60 text-sm">{{ userProfile.username }}</p>
            <p class="text-white/80 text-sm mt-2">{{ userProfile.bio }}</p>
          </div>

          <!-- Stats -->
          <div class="flex justify-around py-4 border-t border-white/10">
            <div class="text-center">
              <p class="text-white font-bold text-lg">{{ userProfile.followers }}</p>
              <p class="text-white/60 text-sm">Followers</p>
            </div>
            <div class="text-center">
              <p class="text-white font-bold text-lg">{{ userProfile.following }}</p>
              <p class="text-white/60 text-sm">Following</p>
            </div>
          </div>

          <!-- Actions -->
          <div class="space-y-2">
            <button
              @click="openProfile"
              class="w-full px-4 py-2 bg-[#07F468] text-black rounded-lg font-semibold"
            >
              View Full Profile
            </button>
            <button
              class="w-full px-4 py-2 bg-white/10 text-white rounded-lg font-semibold hover:bg-white/20"
            >
              Follow
            </button>
          </div>
        </div>
      </div>
    </aside>
  `
});

// Export to global
if (!window.VueComponents) window.VueComponents = {};
window.VueComponents.PollCreationPanel = PollCreationPanel;
window.VueComponents.BiddingPanel = BiddingPanel;
window.VueComponents.CustomGiftCreationPanel = CustomGiftCreationPanel;
window.VueComponents.TipItemsManagementPanel = TipItemsManagementPanel;
window.VueComponents.ProfileViewPanel = ProfileViewPanel;
})();


