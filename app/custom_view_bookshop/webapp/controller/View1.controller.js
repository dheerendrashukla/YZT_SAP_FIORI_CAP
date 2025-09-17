

sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageBox",
    "sap/ui/core/Fragment",
    "sap/m/MessageToast",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (Controller,MessageBox,Fragment,MessageToast,Filter,FilterOperator) {
        "use strict";

        return Controller.extend("customviewbookshop.controller.View1", {
            onInit() {
                 
            },
            submit: function () {
                //  alert("test");
                var title = this.getView().byId("title").getValue();
                var author = this.getView().byId("author").getValue();
                var price = this.getView().byId("price").getValue();
                var stock = this.getView().byId("stock").getValue();
                var location = this.getView().byId("location").getValue();
                var genre = this.getView().byId("genre").getValue();
                var oModel = this.getView().getModel();

                //   alert(title+" "+author);   
                var oContext = oModel.bindList("/Books").create({
                    "title": title,
                    "author": author,
                    "price": price,
                    "stock": stock,
                    "location": location,
                    "genre": genre
                });
                
                oContext.created().then(() => {
                    // ✅ Refresh the table binding
                    this.onRefresh("booksTable");

                    MessageBox.success("Product Added successfully");
                    // Clear input fields
                    this.getView().byId("title").setValue(null);
                    this.getView().byId("author").setValue(null);
                    this.getView().byId("price").setValue(null);
                    this.getView().byId("stock").setValue(null);
                    this.getView().byId("location").setValue(null);
                    this.getView().byId("genre").setValue(null);                   

                }).catch((err) => {
                    MessageBox.success("Error adding new product");
                    console.error("Error adding Item :" + err);
                });
            },
           	onCollapseExpandPress() {
			const oSideNavigation = this.byId("sideNavigation"),
				bExpanded = oSideNavigation.getExpanded();

			oSideNavigation.setExpanded(!bExpanded);
		},
            onAddBookPressed: function(){
                this.hideAllPanels();
                var oPanel = this.byId("Panel1");
                oPanel.setVisible(true);
            },
            onViewDetailsBookPressed : function(){
                this.hideAllPanels();
                var oPanel = this.byId("Panel2");
                oPanel.setVisible(true);
            },
            onEditBookPressed: function(){
                this.hideAllPanels();
                var oPanel = this.byId("Panel3");
                oPanel.setVisible(true);
            },
            hideAllPanels: function(){
                this.byId("Panel1").setVisible(false);
                this.byId("Panel2").setVisible(false);
                this.byId("Panel3").setVisible(false);
            },
            
            onRefresh: function (tableName = "booksTable") {
                    var oBinding = this.byId(tableName).getBinding("items");

                if (oBinding.hasPendingChanges()) {
                    MessageBox.error("Before refreshing, please save or revert your changes");
                    return;
                }
                oBinding.refresh();
                MessageToast.show("Data Refreshed");
            },
            onActionPressed: function(oEvent){
                var oButton = oEvent.getSource();
                var oContext = oButton.getBindingContext();
                this._oSelectedContext = oContext;

                if(!this._oActionSheet){
                    Fragment.load({
                        id: this.getView().getId(),
                        name:"customviewbookshop.view.ActionSheet",
                        controller: this
                    }).then(function(_oActionSheet){
                        this._oActionSheet = _oActionSheet;
                        this.getView().addDependent(this._oActionSheet);
                        this._oActionSheet.openBy(oButton);
                    }.bind(this));
                }
                else{
                    this._oActionSheet.openBy(oButton);
                }
            },
           onDeletePress: function () {
            const oContext = this._oSelectedContext;
            const sBookId = oContext.getProperty("id");

            MessageBox.confirm(`Are you sure you want to delete this book with ID: ${sBookId}?`, {
                actions: [MessageBox.Action.YES, MessageBox.Action.NO],
                onClose: function (oAction) {
                if (oAction === MessageBox.Action.YES) {
                oContext.delete("$direct").then(function () {
                    MessageBox.success(`Book ID: ${sBookId} deleted successfully.`);
                    }).catch(function (oError) {
                    MessageBox.error(`Error deleting book ID: ${sBookId}. ${oError.message || "Please try again later."}`);
                    }); 
                    }
                }
            });  
        },
        onEditPress: function(){
            var oData = this._oSelectedContext.getObject();
            MessageToast.show("Edit action for Item ID: " + oData.id);
            this.onEditBookPressed();
            var product_model = this.getOwnerComponent().getModel();
            let aFilters = [
                new Filter("id", FilterOperator.EQ,oData.id)
            ];

            let oBinding = product_model.bindList("/Books");
            oBinding.filter(aFilters);

            oBinding.requestContexts().then((aContexts) => {

                if(aContexts.length > 0){
                    aContexts.forEach((oContext) => {
                         let oUser = oContext.getObject();
                         this.getView().byId("titleupdate").setValue(oUser.title);
                         this.getView().byId("authorupdate").setValue(oUser.author);
                         this.getView().byId("priceupdate").setValue(oUser.price);
                         this.getView().byId("stockupdate").setValue(oUser.stock);
                         this.getView().byId("locationupdate").setValue(oUser.location);
                         this.getView().byId("genreupdate").setValue(oUser.genre);
                         this.getView().byId("itemCode").setValue(oUser.id);
                    });
                }
                else{
                    MessageBox.error("No Book found with the specific ID");
                }
            }).catch((oError) => {
                MessageBox.error("Error retrieving book details: " + oError);
            });       
        },
        updateItem : function(){
            var itemCode  = this.getView().byId("itemCode").getValue();
            var title = this.getView().byId("titleupdate").getValue();
            var author = this.getView().byId("authorupdate").getValue();
            var price = this.getView().byId("priceupdate").getValue();
            var stock = this.getView().byId("stockupdate").getValue();
            var location = this.getView().byId("locationupdate").getValue();
            var genre = this.getView().byId("genreupdate").getValue();

            var update_oModel = this.getView().getModel();
            var sPath = "/Books('"+ itemCode +"')";
            var oContext = update_oModel.bindContext(sPath).getBoundContext();
            // Refresh the table or list binding
            this.onRefresh("booksTable");
            var oView = this.getView();
            function resetBusy(){
                oView.setBusy(false);
            }
            oView.setBusy(true);
            oContext.setProperty("title",title);
            oContext.setProperty("author",author);
            oContext.setProperty("price",price);
            oContext.setProperty("stock",stock);
            oContext.setProperty("location",location);
            oContext.setProperty("genre",genre);

            update_oModel.submitBatch("auto").then(function(){
                resetBusy();
                MessageBox.success("Item Details updated successfully");
                             
            }).catch(function(err) {
                resetBusy();
                MessageBox.error("An Error occured while updating the item: " + err);
            });

        }
    });
    });